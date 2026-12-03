import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const source = process.argv[2];
if (!source) throw new Error('Pass the directory containing the authorized showroom export.');

cpSync(join(source, 'files'), 'public', { recursive: true });
for (const asset of ['fox-logo.png', 'logo.avif', 'media/sflogo.svg', 'media/image.png']) {
  rmSync(join('public', asset), { force: true });
}

const original = readFileSync(join(source, 'index-779a7a8a.js'), 'utf8');
const runtime = original
  .replace(/\bVero Italy\b/gi, 'ClothingBrand')
  .replace(/Powered By Strategy Fox/gi, 'Powered by Muskan Somani')
  .replace(/At Strategy Fox, we are pioneers in crafting immersive and innovative digital experiences that redefine the way businesses interact with their customers\.[^"]*/i,
    'ClothingBrand brings its collection to an interactive showroom.')
  .replace(/\bStrategy Fox\b/gi, 'ClothingBrand')
  .replace(/CHAT WITH FOX/g, 'CHAT WITH CLOTHINGBRAND')
  .replaceAll('/fox-logo.png', '/clothingbrand-icon.svg')
  .replaceAll('/logo.avif', '/powered-by-muskan-somani.svg')
  .replace('alt:"Brand Logo",className:styles$6.brandLogo', 'alt:"Powered by Muskan Somani",className:styles$6.brandLogo')
  .replaceAll('/media/image.png', '/clothingbrand-wordmark.svg')
  .replace(/jsxRuntimeExports\.jsx\("img",\{id:"powered-by-loader",[^}]+\}\)/,
    'jsxRuntimeExports.jsx("p",{id:"powered-by-loader",className:"clothing-credit",children:"Powered by Muskan Somani"})')
  .replace(/BASE_URL="[^"]+"/, 'BASE_URL="/showroom-catalogue"')
  .replace('price:aC.node.price,compareAtPrice:aC.node.compareAtPrice,',
    'price:aC.node.price.amount,compareAtPrice:aC.node.compareAtPrice?.amount,')
  .replace('jsxRuntimeExports.jsx(PointerLockControls,{makeDefault:!0,',
    'jsxRuntimeExports.jsx(PointerLockControls,{selector:"#container canvas",makeDefault:!0,')
  .replace(/domain:"[^"]+",storefrontAccessToken:"[^"]+"/g,
    'domain:window.location.host,storefrontAccessToken:""')
  .replace(/https:\/\/\$\{(client\$\d+\.domain)\}\/api\//g, '/api/')
  .replaceAll('VEROITALY10', 'CLOTHINGBRAND10')
  .replaceAll(' enquiry@veroitaly.com', ' Unavailable')
  .replace('text:"Preparing your order..."', 'text:"Preparing your bag..."')
  .replace('title:"Order Ready",text:"Click \'Proceed\' to continue to checkout in a new window"',
    'title:"Checkout Summary",text:"Click \'Proceed\' to review your bag in a new window"')
  .replace(/const API_TOKEN="[^"]+"/, 'const API_TOKEN=""')
  .replace(/vapi=new _default\("[^"]+"\)/,
    'vapi={on(){},off(){},stop(){},start(){return Swal.fire({title:"Voice assistant unavailable",text:"Voice service is not configured for this showroom."})}}')
  .replace('vapi.start(characterAssistant).then(DC=>{', 'vapi.start(characterAssistant).then(DC=>{IC("inactive");')
  .replace('console.log("response: ",iC),eC(iC)', 'eC(iC)');

writeFileSync('public/assets/index-779a7a8a.js', runtime);
const css = readFileSync(join(source, 'index-7ba8e05d.css'), 'utf8');
writeFileSync('public/assets/index-7ba8e05d.css', css + '\n.clothing-credit{color:inherit;font:500 14px Poppins,sans-serif;margin:12px 0;text-align:center}\n');

const catalogue = JSON.parse(readFileSync(join(source, 'shopify.json'), 'utf8'));
catalogue.data.products.edges = catalogue.data.products.edges.filter(
  ({ node }) => /^Vero Italy$/i.test(node.vendor?.trim() ?? ''),
);
for (const { node } of catalogue.data.products.edges) {
  node.metafields = { edges: (node.metafields ?? []).filter(Boolean).map(node => ({ node })) };
  for (const field of ['title', 'description', 'descriptionHtml', 'vendor']) {
    node[field] = node[field]?.replace(/\bVero Italy\b/gi, 'ClothingBrand');
  }
}
writeFileSync('public/catalogue.json', JSON.stringify(catalogue));
