-- OPTIONAL sample data. Run after schema.sql. Images are added from the admin dashboard.
insert into public.collections (name, slug, description, published, sort_order) values
  ('Autumn / Winter 26', 'autumn-winter-26', 'Long lines, heavy cotton and wool that holds its shape. Cut for cold mornings and late trains.', true, 1),
  ('Essentials', 'essentials', 'The pieces everything else is built around. Restocked every season.', true, 2)
on conflict (slug) do nothing;

insert into public.products (name, slug, description, price, category, colors, featured, published, collection_id)
select v.name, v.slug, v.description, v.price, v.category, v.colors::jsonb, v.featured, true, c.id
from (values
  ('Column Overcoat', 'column-overcoat', 'A straight, unlined overcoat in double-faced wool. Falls to mid-calf with a concealed placket.', 420, 'Outerwear', '[{"name":"Black","hex":"#000000"},{"name":"Camel","hex":"#b89b78"}]', true, 'autumn-winter-26'),
  ('Boxy Poplin Shirt', 'boxy-poplin-shirt', 'Crisp cotton poplin with a dropped shoulder and a slightly cropped body.', 140, 'Shirts', '[{"name":"White","hex":"#ffffff"},{"name":"Sand","hex":"#d9cdbb"}]', true, 'autumn-winter-26'),
  ('Pleated Wool Trouser', 'pleated-wool-trouser', 'High-waisted, double-pleated trouser in a mid-weight wool blend.', 210, 'Trousers', '[{"name":"Charcoal","hex":"#3a3a3a"},{"name":"Black","hex":"#000000"}]', true, 'autumn-winter-26'),
  ('Heavy Jersey Tee', 'heavy-jersey-tee', 'A 280gsm cotton tee that keeps its shoulder line after a hundred washes.', 65, 'Basics', '[{"name":"White","hex":"#ffffff"},{"name":"Black","hex":"#000000"},{"name":"Grey","hex":"#8d8b87"}]', true, 'essentials'),
  ('Ribbed Merino Knit', 'ribbed-merino-knit', 'Fine-gauge merino, ribbed throughout, with a relaxed funnel neck.', 190, 'Knitwear', '[{"name":"Ecru","hex":"#efe8dd"},{"name":"Black","hex":"#000000"}]', false, 'essentials'),
  ('Utility Overshirt', 'utility-overshirt', 'Washed cotton twill overshirt with four pockets and corozo buttons.', 175, 'Shirts', '[{"name":"Stone","hex":"#b9b2a5"},{"name":"Black","hex":"#000000"}]', false, 'essentials')
) as v(name, slug, description, price, category, colors, featured, col)
join public.collections c on c.slug = v.col
on conflict (slug) do nothing;

insert into public.product_sizes (product_id, size, stock)
select p.id, s, 10 from public.products p cross join unnest(array['S','M','L','XL']) as s
on conflict do nothing;
