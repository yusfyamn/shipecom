// Synthetic fixtures shared by the docs and OpenAPI. IDs are placeholders.
const category = { id:"cat_tees", name:"Tees", handle:"tees", description:null, category_children:[] }
const product = {
  id:"prod_example", handle:"heavyweight-tee", title:"Heavyweight tee",
  description:"Heavy cotton jersey.", shortDescription:null, thumbnail:null, images:[],
  variants:[{
    id:"replace-with-variant-id", title:"Black / M", sku:"TEE-BLK-M", inventory_quantity:8,
    prices:[{id:"price_example", amount:4800, currency_code:"usd"}],
    options:[{value:"Black",option:{title:"Color"}},{value:"M",option:{title:"Size"}}],
  }],
  categories:[{id:category.id,name:category.name,handle:category.handle}],
  collectionHandles:["new-arrivals"], seoTitle:null, seoDescription:null,
}
const customer = {id:"cust_example",email:"sam@example.com",firstName:"Sam",lastName:"Lee",phone:null,marketingOptIn:false}
const address = {
  id:"addr_example", first_name:"Sam", last_name:"Lee", address_1:"1 Example St", address_2:null,
  city:"New York", province:null, postal_code:"10001", country_code:"US", phone:null,
  is_default_shipping:false, is_default_billing:false,
}
const order = {
  id:"ord_example",display_id:1048,status:"pending",payment_status:"pending",created_at:"2026-01-12T12:30:00Z",
  total:4800,subtotal:4800,shipping_total:null,discount_total:null,promo_discount_total:null,promo_code:null,currency_code:"usd",
  items:[{id:"item_example",variant_id:product.variants[0].id,sku:"TEE-BLK-M",title:product.title,quantity:1,unit_price:4800}],
  shipping_address:{first_name:"Sam",last_name:"Lee",email:customer.email,phone:null,address_1:address.address_1,
    city:address.city,province:null,postal_code:address.postal_code,country_code:"US"},
  tracking_number:null,cargo_company:null,tracking_url:null,
}
export const examples = {
  listProducts:{items:[product],count:1,page:1,limit:24},
  listHandles:{handles:[product.handle]}, getProduct:{product:{...product,related:[]}},
  listCategories:{categories:[{...category,rank:0,parent_category_id:null}]},
  getCategory:{category:{...category,ogImageUrl:null,parent_category:null}},
  getCollection:{title:"New arrivals",handle:"new-arrivals",products:[product],page:1,count:1},
  getSettings:{settings:{name:"VÄRN Studio",locale:"en-US",currency:"usd",announcement:"Free shipping",
    featuredCollection:"new-arrivals",shippingDetail:"Free shipping",returnsDetail:"Returns within 14 days.",
    email:"store@example.com",shippingAmountMinor:0}},
  previewPromotion:{merchandiseDiscountMinor:0,totalDiscountMinor:0,applied:[],rejectedCode:{code:"WELCOME",reason:"invalid"}},
  listReviews:{reviews:[{id:"rev_example",rating:5,content:"Fits well.",reviewerName:"Sam",photoUrls:[],adminReply:null,
    createdAt:"2026-01-14T12:30:00Z"}],count:1,avgRating:5},
  register:{customer},login:{customer},updateProfile:{customer},
  listOrders:{orders:[order]},listAddresses:{addresses:[address]},createAddress:{address},updateAddress:{address},
  stripeWebhook:{received:true},
}
const messages = {
  401:"Sign in required.",404:"Address not found.",409:"An account with this email already exists.",
  429:"Too many requests. Try again in a minute.",500:"Could not start the session.",
}
const invalid = {
  startCheckout:"Payment is not set up yet, so checkout is closed.",stripeWebhook:"invalid signature",
  submitReview:"A name, email and review are required.",register:"Enter a valid email.",
  updateProfile:"A first and last name are required.",changePassword:"Password must be at least 8 characters.",
  createAddress:"Name, street, and city are required.",updateAddress:"Name, street, and city are required.",
}
export function errorExample(id,status){
  if(status===401 && id==="login") return {error:"Email or password is incorrect."}
  return {error:status===400 ? invalid[id] : messages[status]}
}
