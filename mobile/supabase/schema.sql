-- Run in Supabase: SQL Editor > New query > paste > Run.
create extension if not exists pg_trgm;

create extension if not exists postgis;

create table generic_medicines (
    id bigserial primary key,
    generic_name text not null,
    strength text,
    drug_class text,
    pndf_listed boolean default true
);

create table brand_products (
    id bigserial primary key,
    generic_id bigint references generic_medicines on delete cascade,
    product_name text not null,
    manufacturer text,
    fda_reg_no text,
    price numeric(10, 2) not null,
    is_generic boolean default false
);

create table pharmacies (
    id bigserial primary key,
    name text not null,
    address text,
    geog geography (point, 4326) not null
);

create table pharmacy_inventory (
    pharmacy_id bigint references pharmacies on delete cascade,
    generic_id bigint references generic_medicines on delete cascade,
    status text check (
        status in ('In', 'Low', 'Out')
    ) default 'In',
    primary key (pharmacy_id, generic_id)
);

create index on brand_products using gin (product_name gin_trgm_ops);

create index on generic_medicines using gin (generic_name gin_trgm_ops);

create index on pharmacies using gist (geog);

alter table generic_medicines enable row level security;

alter table brand_products enable row level security;

alter table pharmacies enable row level security;

alter table pharmacy_inventory enable row level security;

create policy "public read" on generic_medicines for
select using (true);

create policy "public read" on brand_products for
select using (true);

create policy "public read" on pharmacies for select using (true);

create policy "public read" on pharmacy_inventory for
select using (true);

-- Search: matches a brand OR generic name, then returns every product sharing that generic (so "Amoxil" lists its generics).
create or replace function search_medicines(q text,lim int default 20)
returns table(id bigint,product_name text,generic_name text,price numeric,brand_price numeric,is_generic boolean,fda_reg_no text,pndf_listed boolean)
language sql stable as $$
 with hit as(select distinct p.generic_id from brand_products p join generic_medicines g on g.id=p.generic_id
  where q='' or p.product_name ilike '%'||q||'%' or g.generic_name ilike '%'||q||'%' or similarity(p.product_name,q)>0.3 or similarity(g.generic_name,q)>0.3)
 select p.id,p.product_name,g.generic_name||coalesce(' '||g.strength,''),p.price,
  (select max(b.price) from brand_products b where b.generic_id=g.id and not b.is_generic),p.is_generic,p.fda_reg_no,g.pndf_listed
 from brand_products p join generic_medicines g on g.id=p.generic_id where p.generic_id in(select generic_id from hit)
 order by p.is_generic desc,p.price asc limit lim $$;

-- Nearby botikas within radius_m metres; stock_status comes from pharmacy_inventory (optionally for one generic).
create or replace function nearby_pharmacies(lat double precision,lng double precision,radius_m int default 5000,med_id bigint default null)
returns table(id bigint,name text,address text,lat double precision,lng double precision,distance_m double precision,stock_status text)
language sql stable as $$
 select p.id,p.name,p.address,st_y(p.geog::geometry),st_x(p.geog::geometry),st_distance(p.geog,st_makepoint(lng,lat)::geography),
  coalesce((select i.status from pharmacy_inventory i where i.pharmacy_id=p.id and(med_id is null or i.generic_id=med_id)
   order by case i.status when 'In' then 0 when 'Low' then 1 else 2 end limit 1),'Out')
 from pharmacies p where st_dwithin(p.geog,st_makepoint(lng,lat)::geography,radius_m) order by 6 $$;

-- Sample data
insert into
    generic_medicines (generic_name, strength)
values ('Amoxicillin', '500mg'),
    ('Amlodipine', '5mg'),
    ('Paracetamol', '500mg');

insert into
    brand_products (
        generic_id,
        product_name,
        fda_reg_no,
        price,
        is_generic
    )
values (
        1,
        'Amoxil',
        null,
        27.08,
        false
    ),
    (
        1,
        'TGP Amoxicillin 500mg',
        'DR-XY0001',
        6.50,
        true
    ),
    (
        1,
        'Rhea Amoxicillin 500mg',
        'DR-XY0002',
        9.25,
        true
    ),
    (
        1,
        'RiteMed Amoxicillin 500mg',
        'DR-XY0003',
        11,
        true
    ),
    (2, 'Norvasc', null, 32, false),
    (
        2,
        'TGP Amlodipine 5mg',
        'DR-XY0004',
        4.20,
        true
    ),
    (
        2,
        'RiteMed Amlodipine 5mg',
        'DR-XY0005',
        6.50,
        true
    ),
    (
        3,
        'Biogesic',
        null,
        6.50,
        false
    ),
    (
        3,
        'TGP Paracetamol 500mg',
        'DR-XY0006',
        1.50,
        true
    ),
    (
        3,
        'Rhea Paracetamol 500mg',
        'DR-XY0007',
        2.25,
        true
    );

insert into pharmacies(name,address,geog) values
('Botika ng Barangay Sta. Lucia','Taytay, Rizal',st_makepoint(121.1350,14.5725)::geography),('TGP Cainta Junction','Cainta, Rizal',st_makepoint(121.1190,14.5790)::geography),
('Mercury Drug Ortigas Ext.','Cainta, Rizal',st_makepoint(121.1130,14.5900)::geography),('Watsons Robinsons Metro East','Pasig City',st_makepoint(121.0990,14.6180)::geography);

insert into
    pharmacy_inventory
values (1, 1, 'In'),
    (1, 3, 'Low'),
    (2, 1, 'In'),
    (2, 2, 'In'),
    (3, 2, 'Low'),
    (4, 1, 'Out');