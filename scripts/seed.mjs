// Invented sample data for local development. Not real products, prices or stock.
import postgres from 'postgres';

const url = process.env.DATABASE_URL;
if (!url || !/@(127\.0\.0\.1|localhost)[:/]/.test(url)) throw new Error('Sample data loads into a local database only.');
const sql = postgres(url, { onnotice: () => {} });

const categories = [
  ['fashion', null, ['Clothing & Fashion', 'कपडा र फेसन', 'कपड़े और फ़ैशन']],
  ['mens', 'fashion', ["Men's Wear", 'पुरुष पहिरन', 'पुरुषों के कपड़े']],
  ['womens', 'fashion', ["Women's Wear", 'महिला पहिरन', 'महिलाओं के कपड़े']],
  ['electronics', null, ['Electronics & Mobile', 'इलेक्ट्रोनिक्स र मोबाइल', 'इलेक्ट्रॉनिक्स और मोबाइल']],
  ['household', null, ['Household & Daily Use', 'घरायसी सामान', 'घरेलू सामान']],
];
// [category, type, English, Nepali, Hindi, price NPR, stock, colour]
const items = [
  ['mens','t-shirt','Cotton Round Neck T-Shirt','सुती टी-सर्ट','सूती टी-शर्ट',650,20,'Black'],
  ['mens','t-shirt','Polo T-Shirt','पोलो टी-सर्ट','पोलो टी-शर्ट',950,12,'Blue'],
  ['mens','shirt','Casual Check Shirt','चेक सर्ट','चेक शर्ट',1450,0,'Red'],
  ['mens','jacket','Light Winter Jacket','हल्का ज्याकेट','हल्की जैकेट',3200,6,'Black'],
  ['womens','kurta','Printed Cotton Kurta','सुती कुर्ता','सूती कुर्ता',1350,15,'Pink'],
  ['womens','kurta','Embroidered Kurta Set','कुर्ता सेट','कुर्ता सेट',2650,8,'Blue'],
  ['womens','shawl','Woollen Shawl','ऊनी सल','ऊनी शॉल',1800,10,'Maroon'],
  ['womens','saree','Everyday Saree','साडी','साड़ी',2100,5,'Green'],
  ['electronics','charger','Fast Mobile Charger 25W','मोबाइल चार्जर','मोबाइल चार्जर',850,30,'White'],
  ['electronics','cable','Type-C Charging Cable','चार्जिङ केबल','चार्जिंग केबल',300,50,'White'],
  ['electronics','earphone','Wired Earphones','इयरफोन','इयरफ़ोन',450,25,'Black'],
  ['electronics','earphone','Wireless Earbuds','वायरलेस इयरबड्स','वायरलेस ईयरबड्स',2400,0,'Black'],
  ['electronics','power-bank','Power Bank 10000mAh','पावर बैंक','पावर बैंक',1950,9,'Blue'],
  ['electronics','phone-cover','Clear Phone Cover','मोबाइल कभर','मोबाइल कवर',250,40,'Clear'],
  ['household','bottle','Steel Water Bottle 1L','स्टिल पानी बोतल','स्टील पानी बोतल',700,18,'Silver'],
  ['household','container','Kitchen Storage Container Set','भण्डारण डब्बा सेट','स्टोरेज डिब्बा सेट',1100,7,'Clear'],
  ['household','towel','Cotton Bath Towel','सुती तौलिया','सूती तौलिया',550,22,'Pink'],
  ['household','lamp','LED Desk Lamp','एलईडी टेबल बत्ती','एलईडी टेबल लैंप',1250,11,'White'],
  ['household','umbrella','Folding Umbrella','छाता','छाता',600,14,'Black'],
];
const aliases = [
  ['jyaket','jacket'],['jaket','jacket'],['kurti','kurta'],['sari','saree'],['shal','shawl'],['bottal','bottle'],
  ['tshirt','t-shirt'],['chhata','umbrella'],['chata','umbrella'],['chaata','umbrella'],['batti','lamp'],
  ['kamij','shirt'],['kamiz','shirt'],['chargar','charger'],['taulia','towel'],['tauliya','towel'],['dabba','container'],
  ['tshrt','t-shirt'],['phone','mobile'],['कमिज','shirt'],
];
const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

await sql.begin(async (tx) => {
  await tx`truncate outbox, support_messages, support_cases, product_questions, product_reviews, staff_sessions, customer_sessions, account_contacts, accounts, categories, brands, warehouses, products, search_aliases, suppliers, orders, cart_items, wishlist_items, wishlist_shares, guest_verifications cascade`;
  const cat = {};
  for (const [i, [key, parent, names]] of categories.entries()) {
    const [row] = await tx`insert into categories (category_key, parent_id, sort_order)
      values (${key}, ${parent ? cat[parent].id : null}, ${i}) returning id`;
    const [colour] = await tx`insert into product_attribute_definitions (category_id, attribute_key, label, is_filterable)
      values (${row.id}, 'colour', 'Colour', true) returning id`;
    cat[key] = { id: row.id, colour: colour.id };
    for (const [j, code] of ['en', 'ne', 'hi'].entries())
      await tx`insert into category_translations (category_id, language_code, name) values (${row.id}, ${code}, ${names[j]})`;
  }
  const [brand] = await tx`insert into brands (name, slug) values ('Sample Brand', 'sample-brand') returning id`;
  const [wh] = await tx`insert into warehouses (warehouse_code, name) values ('KTM1', 'Kathmandu (sample)') returning id`;

  const add = async ([category, type, en, ne, hi, price, stock, colour], n, state = 'published') => {
    const code = `NJ${1001 + n}`;
    const [p] = await tx`insert into products (product_code, primary_category_id, brand_id, product_type, publication_state, published_at)
      values (${code}, ${cat[category].id}, ${brand.id}, ${type}, ${state},
        ${state === 'draft' ? null : new Date(Date.UTC(2026, 11, 1, 0, n))}) returning id`;
    for (const [lang, name] of [['en', en], ['ne', ne], ['hi', hi]])
      await tx`insert into product_translations (product_id, language_code, name, slug, short_description, content_state)
        values (${p.id}, ${lang}, ${name}, ${slugify(en)}, ${lang === 'en' ? `Sample description for ${en}.` : null}, 'approved')`;
    await tx`insert into product_attribute_values (product_id, attribute_definition_id, value_text)
      values (${p.id}, ${cat[category].colour}, ${colour})`;
    const [v] = await tx`insert into product_variants (product_id, sku, variant_label)
      values (${p.id}, ${code + '-STD'}, 'Standard') returning id`;
    await tx`insert into variant_prices (variant_id, selling_price, effective_from) values (${v.id}, ${price}, '2026-01-01')`;
    if (stock > 0) await tx`insert into inventory_movements (variant_id, warehouse_id, movement_type, on_hand_delta, idempotency_key, reason)
      values (${v.id}, ${wh.id}, 'opening', ${stock}, ${'seed-' + code}, 'Sample opening stock')`;
    return p.id;
  };
  for (const [n, item] of items.entries()) {
    const id = await add(item, n);
    if (n % 5 === 0) await tx`insert into featured_products (product_id, sort_order) values (${id}, ${n})`;
  }
  // One of each hidden or unavailable state.
  await add(['household','lamp','Old Model Night Lamp','पुरानो बत्ती','पुराना लैंप',500,0,'White'], 100, 'discontinued');
  await add(['electronics','charger','Recalled Car Charger','कार चार्जर','कार चार्जर',400,5,'Black'], 101, 'withdrawn');
  await add(['mens','shirt','Unreleased Draft Shirt','मस्यौदा','मसौदा',999,5,'Black'], 102, 'draft');
  await tx`insert into suppliers (supplier_code, legal_name, country_code, supplier_state, verification_note)
    values ('SAMPLE-KTM', 'Sample Wholesaler', 'NP', 'verified', 'Invented sample record')`;
  for (const [alias, term] of aliases) await tx`insert into search_aliases values (${alias}, ${term})`;
});
console.log('Sample data loaded.');
await sql.end();
