/* Sample catalogue: Pakistani clothing. Photos are generated SVG placeholders
   (see ui.js zaraibImage) — replace with real photo URLs via the admin panel. */
const SEED_PRODUCTS = [
  {id:1, name:"Embroidered Shalwar Kameez", cat:"men", sub:"Shalwar Kameez", price:5490, oldPrice:6990, stock:12, pop:95, isNew:false, isBest:true,
   sizes:["S","M","L","XL"], colors:[{name:"Black",hex:"#1a1a1a"},{name:"Ivory",hex:"#efe9dc"}], reviews:[{n:"Bilal",r:5,t:"Perfect fit and excellent fabric."}]},
  {id:2, name:"Premium Cotton Kurta", cat:"men", sub:"Kurta", price:3200, oldPrice:null, stock:20, pop:88, isNew:true, isBest:true,
   sizes:["M","L","XL"], colors:[{name:"White",hex:"#f5f5f0"},{name:"Olive",hex:"#6b7a4f"}], reviews:[{n:"Usman",r:4,t:"Comfortable for daily wear."}]},
  {id:3, name:"Slim Fit Formal Shirt", cat:"men", sub:"Shirts", price:2450, oldPrice:2990, stock:34, pop:70, isNew:false, isBest:false,
   sizes:["S","M","L","XL"], colors:[{name:"Sky",hex:"#a8c4dd"},{name:"Black",hex:"#1a1a1a"}], reviews:[]},
  {id:4, name:"Dress Pants Classic", cat:"men", sub:"Pants", price:2890, oldPrice:null, stock:15, pop:62, isNew:false, isBest:false,
   sizes:["M","L","XL"], colors:[{name:"Charcoal",hex:"#3a3a3a"},{name:"Beige",hex:"#d8c9ae"}], reviews:[]},
  {id:5, name:"Wool Blend Waistcoat", cat:"men", sub:"Waistcoat", price:4200, oldPrice:5200, stock:8, pop:58, isNew:false, isBest:false,
   sizes:["M","L","XL"], colors:[{name:"Brown",hex:"#7a5230"},{name:"Black",hex:"#1a1a1a"}], reviews:[{n:"Hamza",r:5,t:"Looks very premium with kurta."}]},
  {id:6, name:"Lawn Suit 3-Piece Embroidered", cat:"women", sub:"Lawn Suits", price:4990, oldPrice:6490, stock:18, pop:98, isNew:true, isBest:true,
   sizes:["S","M","L","XL"], colors:[{name:"Rose",hex:"#d98c9c"},{name:"Teal",hex:"#2f7f7f"},{name:"Mustard",hex:"#c9a03a"}], reviews:[{n:"Ayesha",r:5,t:"Beautiful print, exactly like the picture."}]},
  {id:7, name:"Classic Nida Abaya", cat:"women", sub:"Abaya", price:5500, oldPrice:null, stock:10, pop:85, isNew:false, isBest:true,
   sizes:["S","M","L","XL"], colors:[{name:"Black",hex:"#1a1a1a"},{name:"Navy",hex:"#23304f"}], reviews:[{n:"Fatima",r:4,t:"Good quality fabric, flows nicely."}]},
  {id:8, name:"Digital Print Kurti", cat:"women", sub:"Kurtis", price:1890, oldPrice:2390, stock:40, pop:76, isNew:false, isBest:false,
   sizes:["S","M","L","XL"], colors:[{name:"Coral",hex:"#e07856"},{name:"Mint",hex:"#9fd4bc"}], reviews:[]},
  {id:9, name:"Banarsi Silk Saree", cat:"women", sub:"Saree", price:8900, oldPrice:10900, stock:5, pop:90, isNew:true, isBest:true,
   sizes:["Free Size"], colors:[{name:"Maroon",hex:"#6e1f2e"},{name:"Gold",hex:"#b08d3e"}], reviews:[{n:"Sana",r:5,t:"Wore it at a wedding, everyone asked where from!"}]},
  {id:10, name:"Kids Shalwar Kameez Set", cat:"kids", sub:"Boys", price:1990, oldPrice:2490, stock:25, pop:66, isNew:false, isBest:false,
   sizes:["S","M","L"], colors:[{name:"White",hex:"#f5f5f0"},{name:"Blue",hex:"#4f7ab5"}], reviews:[]},
  {id:11, name:"Girls Frock 2-Piece", cat:"kids", sub:"Girls", price:1750, oldPrice:null, stock:30, pop:72, isNew:true, isBest:false,
   sizes:["S","M","L"], colors:[{name:"Pink",hex:"#e8a3b8"},{name:"Lilac",hex:"#b9a3d8"}], reviews:[]},
  {id:12, name:"Winter Shawl Suit — Men", cat:"winter", sub:"Shalwar Kameez", price:6800, oldPrice:8200, stock:9, pop:80, isNew:false, isBest:true,
   sizes:["M","L","XL"], colors:[{name:"Camel",hex:"#b08d5e"},{name:"Grey",hex:"#8a8a8a"}], reviews:[]},
  {id:13, name:"Winter Velvet Kurta — Women", cat:"winter", sub:"Kurtis", price:4600, oldPrice:null, stock:11, pop:74, isNew:true, isBest:false,
   sizes:["S","M","L","XL"], colors:[{name:"Maroon",hex:"#6e1f2e"},{name:"Emerald",hex:"#1f6e4e"}], reviews:[]},
  {id:14, name:"Summer Chiffon Suit", cat:"summer", sub:"Lawn Suits", price:3900, oldPrice:4700, stock:22, pop:82, isNew:false, isBest:true,
   sizes:["S","M","L","XL"], colors:[{name:"Peach",hex:"#f0b58a"},{name:"Aqua",hex:"#8ac4d8"}], reviews:[]},
  {id:15, name:"Summer Lawn Kurta — Men", cat:"summer", sub:"Kurta", price:2100, oldPrice:null, stock:28, pop:60, isNew:false, isBest:false,
   sizes:["S","M","L","XL"], colors:[{name:"White",hex:"#f5f5f0"},{name:"Sand",hex:"#d9c9a8"}], reviews:[]},
];

const CATEGORIES = [
  {key:"men", label:"Men", subs:["Shalwar Kameez","Kurta","Shirts","Pants","Waistcoat"]},
  {key:"women", label:"Women", subs:["Lawn Suits","Abaya","Kurtis","Saree"]},
  {key:"kids", label:"Kids", subs:["Boys","Girls"]},
  {key:"winter", label:"Winter Collection", subs:["Shalwar Kameez","Kurtis"]},
  {key:"summer", label:"Summer Collection", subs:["Lawn Suits","Kurta"]},
];

const SIZE_CHARTS = {
  men:{cols:["Size","Chest (in)","Length (in)","Shalwar (in)"], rows:[["S","36","40","38"],["M","38","41","40"],["L","40","42","42"],["XL","42","43","44"]]},
  women:{cols:["Size","Bust (in)","Length (in)"], rows:[["S","32","38"],["M","34","40"],["L","36","42"],["XL","38","44"]]},
};

const SEED_GALLERY = [
  {type:"image", url:"", cap:"Lookbook — embroidered lawn", seed:"zr-g1", tone:"#d98c9c"},
  {type:"image", url:"", cap:"Lookbook — formal men", seed:"zr-g2", tone:"#3a3a3a"},
  {type:"image", url:"", cap:"Lookbook — festive gold", seed:"zr-g3", tone:"#b08d3e"},
  {type:"image", url:"", cap:"Lookbook — kids line", seed:"zr-g4", tone:"#9fd4bc"},
];

const WHATSAPP_NUMBER = "923001234567"; // replace with the store's real number