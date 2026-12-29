// Generate the published OpenAPI document from the storefront contracts and route definitions.
import { readFileSync, writeFileSync, readdirSync } from "node:fs"
import assert from "node:assert/strict"
import { detailSchema, productSchema, catalogSchema, collectionSchema, quoteSchema } from "../theme/src/lib/contracts.ts"

import { packages, contractId } from "./versions.mjs"
import { examples, errorExample } from "./api-examples.mjs"

const str = { type: "string" }, text = { type: ["string","null"] }, int = { type:"integer" }
const bool = { type:"boolean" }, money = { ...int, minimum:0, description:"Minor currency units" }
const positive = { ...int, minimum:1 }, email = { ...str, format:"email" }
const arr = items => ({ type:"array", items })
const ref = name => ({ $ref: "#/components/schemas/" + name })
const obj = (properties, required=Object.keys(properties)) => ({type:"object", properties, required})
const nullable = schema => ({anyOf:[schema,{type:"null"}]})
const json = (schema, example) => ({"application/json":{schema,example}})
function contract(schema) {
  const result = schema.toJSONSchema({io:"input"})
  delete result.$schema
  return result
}
const product = contract(productSchema)
const variant = product.properties.variants.items
product.properties.variants.items = ref("Variant")
product.properties.related.items = ref("Product")
const catalog = contract(catalogSchema), collection = contract(collectionSchema)
catalog.properties.items.items = ref("Product")
collection.properties.products.items = ref("Product")
const addressFields = {first_name:str,last_name:str,address_1:str,address_2:text,city:str,province:text,
  postal_code:text,country_code:str,phone:text}
const profile = {first_name:str,last_name:str,phone:text}
const lines = {...arr(ref("CartLine")),minItems:1}
const rating = {...int,minimum:1,maximum:5}
const schemas = {
  Product:product, Variant:variant, Catalog:catalog, Collection:collection, Prices:contract(quoteSchema),
  Error:obj({error:str}), OK:obj({ok:{const:true}}),
  Category:obj({id:str,name:str,handle:str,description:text,rank:int,parent_category_id:text,category_children:arr(ref("Category"))}),
  Settings:obj({name:str,locale:str,currency:str,announcement:str,featuredCollection:str,shippingDetail:str,returnsDetail:str,email:str,shippingAmountMinor:money}),
  CartLine:obj({variantId:str,quantity:positive}),
  Promotion:obj({merchandiseDiscountMinor:money,totalDiscountMinor:money,
    applied:arr(obj({promotionId:str,code:text,name:text,kind:str,class:str,application:str,discountMinor:money,label:str})),
    rejectedCode:nullable(obj({code:str,reason:str}))}),
  Checkout:obj({items:lines,shippingAddress:obj({firstName:str,lastName:str,email,phone:str,address1:str,city:str,province:str,postalCode:str,countryCode:str},[]),
    promoCode:text},["items"]),
  CheckoutResult:obj({orderId:str,displayId:int,totalAmount:money,url:text,reason:text}),
  Customer:obj({id:str,email,firstName:text,lastName:text,phone:text,marketingOptIn:bool}),
  AddressInput:obj(addressFields,["first_name","last_name","address_1","city"]),
  Address:obj({id:str,...addressFields,is_default_shipping:bool,is_default_billing:bool}),
  Review:obj({id:str,rating,content:str,reviewerName:text,photoUrls:arr(str),adminReply:text,createdAt:str}),
  Order:obj({id:str,display_id:int,status:str,payment_status:str,created_at:str,total:int,subtotal:nullable(int),
    shipping_total:nullable(int),discount_total:nullable(int),promo_discount_total:nullable(int),promo_code:text,currency_code:str,
    items:arr(obj({id:str,variant_id:text,sku:text,title:str,quantity:int,unit_price:int})),
    shipping_address:nullable(obj({first_name:text,last_name:text,email:text,phone:text,address_1:text,city:text,province:text,postal_code:text,country_code:str})),
    tracking_number:text,cargo_company:text,tracking_url:text}),
  StripeEvent:obj({type:str,data:obj({object:obj({id:str,payment_status:str,amount_total:int,currency:str,
    client_reference_id:text,metadata:obj({orderId:str},[])},[])})})
}
const paths = {}
const errors = {400:"Invalid request or unavailable checkout",401:"Missing session or invalid credentials",404:"Address not found",
  409:"Email already registered",429:"Too many requests",500:"Session creation failed"}
const session = [{customerSession: []}]
const optional = [{},{customerSession: []}]
const query = (name,schema=str,description) => ({name,in:"query",schema,description})
const paging = (limit=24) => [query("page",{...positive,default:1}),query("limit",{...positive,maximum:60,default:limit})]
const response = (description,schema,example) => ({description,content:json(schema,example)})
function endpoint(tag,method,path,operationId,summary,result,options={}) {
  const {params=[],body,sample,example,security=[],status=200,description,fail=[],missing}=options
  const success = example ?? examples[operationId] ?? (result.$ref===ref("OK").$ref ? {ok:true} : undefined)
  assert.ok(success, operationId)
  const responses = {[status]:response(summary,result,success)}
  for(const code of fail) responses[code]=response(errors[code],ref("Error"),errorExample(operationId,code))
  if(fail.includes(429)) responses[429].headers={"Retry-After":{description:"Seconds to wait",schema:int}}
  if(missing) responses[404]=response("Unknown handle",obj({[missing]:{type:"null"}}),{[missing]:null})
  const parameters = [...params]
  for(const [,name] of path.matchAll(/{(\w+)}/g)) parameters.push({name,in:"path",required:true,schema:str})
  const entry = {tags:[tag],operationId,summary,description,parameters,security,responses}
  if(body) entry.requestBody={required:true,content:json(body,sample)}
  if(["login","register","logout"].includes(operationId)) responses[status].headers={"Set-Cookie":{description:"Sets or clears the HttpOnly customer session",schema:str}}
  paths[path] ??= {}
  paths[path][method]=entry
}
const line = {variantId:"replace-with-variant-id",quantity:1}
const customer = obj({customer:ref("Customer")})
const address = obj({address:ref("Address")})
const addressExample={first_name:"Sam",last_name:"Lee",address_1:"1 Example St",city:"New York",postal_code:"10001",country_code:"US"}
const login = {email:"sam@example.com",password:"replace-with-password"}
const name = {first_name:"Sam",last_name:"Lee"}
endpoint("Catalog","get","/products","listProducts","List published products",ref("Catalog"),{
  params:[query("category",str,"Category handle"),query("collection",str,"Collection handle"),query("search",str,"Search text"),...paging()],
  description:"Use items[].variants[].id for cart operations. Replace example IDs with values from your store."})
endpoint("Catalog","get","/products/handles","listHandles","List product handles",obj({handles:arr(str)}))
endpoint("Catalog","get","/products/{handle}","getProduct","Read a product and its variants",obj({product:ref("Product")}),{missing:"product"})
endpoint("Catalog","get","/categories","listCategories","Read the category tree",obj({categories:arr(ref("Category"))}))
endpoint("Catalog","get","/categories/{handle}","getCategory","Read a category",obj({category:obj({
  id:str,name:str,handle:str,description:text,ogImageUrl:text,parent_category:nullable(ref("Category")),category_children:arr(ref("Category"))})}),{missing:"category"})
endpoint("Catalog","get","/collections/{handle}","getCollection","List collection products",ref("Collection"),{
  params:paging(),description:"An unknown handle returns 200 with a null title, no handle and an empty products array."})
endpoint("Catalog","get","/settings","getSettings","Read public store settings",obj({settings:ref("Settings")}))
endpoint("Checkout","post","/cart/reprice","repriceCart","Refresh variant prices",ref("Prices"),{
  body:obj({variantIds:arr(str)}),sample:{variantIds:[line.variantId]},example:{prices:{[line.variantId]:{priceAmount:4800,productId:"prod_example"}}}})
endpoint("Checkout","post","/promotions","previewPromotion","Preview a discount",ref("Promotion"),{
  body:obj({code:text,lines},["lines"]),sample:{code:"WELCOME",lines:[line]}})
endpoint("Checkout","put","/checkout","rememberCart","Remember an unfinished cart",ref("OK"),{
  body:obj({email,items:lines}),sample:{email:login.email,items:[line]},fail:[429],
  description:"Best effort. An acknowledgement does not guarantee persistence or create an order."})
endpoint("Checkout","post","/checkout","startCheckout","Reserve stock and start Stripe Checkout",ref("CheckoutResult"),{
  body:ref("Checkout"),security:optional,fail:[400,429],sample:{items:[line],shippingAddress:{firstName:"Sam",lastName:"Lee",email:login.email,address1:"1 Example St",city:"New York",postalCode:"10001",countryCode:"US"}},
  description:"Supply a name and email for guest checkout. A signed-in customer can supply identity through the session. Never retry blindly. A session URL does not confirm payment.",
  example:{orderId:"ord_example",displayId:1048,totalAmount:4800,url:"https://example.com/checkout",reason:null}})
endpoint("Reviews","get","/reviews","listReviews","Read approved reviews",obj({reviews:arr(ref("Review")),count:int,avgRating:{type:"number"}}),{
  params:[query("product",str,"Product ID. Omission returns an empty result."),...paging(10)]})
endpoint("Reviews","post","/reviews","submitReview","Submit a review for moderation",ref("OK"),{
  body:obj({productId:str,name:str,email,rating,content:str}),fail:[400,429],sample:{productId:"replace-with-product-id",name:"Sam",email:login.email,rating:5,content:"Fits well."}})
endpoint("Customers","post","/auth/register","register","Create a customer session and account",customer,{
  body:obj({email,password:{...str,minLength:8},...profile},["email","password","first_name","last_name"]),sample:{...login,...name},fail:[400,409,429,500]})
endpoint("Customers","post","/auth/login","login","Sign in",customer,{body:obj({email,password:str}),sample:login,fail:[401,429,500]})
endpoint("Customers","post","/auth/logout","logout","Clear the customer session",ref("OK"),{security:optional})
endpoint("Customers","get","/auth/me","currentCustomer","Read the current customer",obj({customer:nullable(ref("Customer"))}),{security:optional,example:{customer:null}})
endpoint("Customers","patch","/auth/update-profile","updateProfile","Update a customer profile",customer,{
  body:obj(profile,["first_name","last_name"]),sample:name,security:session,fail:[400,401]})
endpoint("Customers","post","/auth/change-password","changePassword","Change a customer password",ref("OK"),{
  body:obj({old_password:str,new_password:{...str,minLength:8}}),sample:{old_password:"current-password",new_password:"new-password"},security:session,fail:[400,401,429]})
endpoint("Customers","get","/orders","listOrders","List the signed-in customer’s orders",obj({orders:arr(ref("Order"))}),{security:session,fail:[401]})
endpoint("Addresses","get","/auth/addresses","listAddresses","List saved addresses",obj({addresses:arr(ref("Address"))}),{security:session,fail:[401]})
endpoint("Addresses","post","/auth/addresses","createAddress","Save an address",address,{
  body:ref("AddressInput"),sample:addressExample,status:201,security:session,fail:[400,401]})
endpoint("Addresses","patch","/auth/addresses/{id}","updateAddress","Replace address fields",address,{
  body:ref("AddressInput"),sample:addressExample,security:session,fail:[400,401,404],description:"Resend both names, street and city. Omitted optional fields reset."})
endpoint("Addresses","delete","/auth/addresses/{id}","deleteAddress","Remove an address",ref("OK"),{security:session,fail:[401,404]})
endpoint("Stripe","post","/stripe/webhook","stripeWebhook","Receive signed Stripe events",obj({received:{const:true}}),{
  body:ref("StripeEvent"),security:[{stripeSignature:[]}],fail:[400],description:"Provider only. The storefront proxy forwards the original signed body and signature to the engine. Only checkout.session.completed with paid status can capture. Receipt does not prove capture."})
catalogSchema.parse(examples.listProducts)
detailSchema.parse(examples.getProduct)
collectionSchema.parse(examples.getCollection)
quoteSchema.parse(paths["/cart/reprice"].post.responses[200].content["application/json"].example)

const spec = {
  openapi:"3.1.0",info:{title:"shipecom Store API",version:packages.engine,description:"Storefront HTTP API. Monetary amounts use integer minor units. Admin Server Actions are separate."},
  servers:[{url:"/api/store",description:"Relative to your storefront or engine origin. Override the host when using this file from the docs site."}],
  paths,components:{schemas,securitySchemes:{
    customerSession:{type:"apiKey",in:"cookie",name:"shipecom_customer"},
    stripeSignature:{type:"apiKey",in:"header",name:"Stripe-Signature",description:"Stripe signature over the original request body"}
  }}
}
spec.info["x-shipecom"] = { ...packages, contractId:contractId(spec) }
const base="src/app/api/store/"
const routes = readdirSync(base,{recursive:true}).filter(f=>f.endsWith("route.ts")).flatMap(file=>{
  const path="/"+file.replaceAll("\\","/").replace("/route.ts","").replace(/\[(\w+)\]/g,"{$1}")
  return [...readFileSync(base+file,"utf8").matchAll(/export async function (GET|PUT|POST|PATCH|DELETE|HEAD|OPTIONS)\(/g)].map(([,method])=>method+" "+path)
})
const operations=Object.entries(paths).flatMap(([path,verbs])=>Object.keys(verbs).map(v=>v.toUpperCase()+" "+path))
assert.deepEqual(operations.sort(),routes.sort())
const output=JSON.stringify(spec,null,2)+"\n"
if(process.argv.includes("--check")) assert.ok(readFileSync("docs/openapi.json","utf8")===output,"Regenerate with npm run openapi")
else writeFileSync("docs/openapi.json",output)
console.log("Matched",operations.length,"Store API operations.")
