import Link from 'next/link';
import {type Product} from '@/data/products';
import {PixPrice} from './pix-price';
import {AddToCart} from './add-to-cart';
import {RatingStars} from './rating-stars';
// Card server component; só o botão é ilha client.
export function ProductCard({p,pixDiscountPercent=0}:{p:Product;pixDiscountPercent?:number}){
 return <article className="card">
  {p.imageUrl?<img className="product-img" src={p.imageUrl} alt={p.name}/>:<div className="icon">{p.icon}</div>}
  {p.badge&&<span className="badge">{p.badge}</span>}
  <h3>{p.name}</h3><RatingStars average={p.ratingAverage} count={p.ratingCount}/><p>{p.description}</p>
  <small>Entrega: {p.delivery} · Estoque {p.stock}</small>
  <PixPrice price={p.price} oldPrice={p.oldPrice} pixDiscountPercent={pixDiscountPercent}/>
  <div className="row"><Link className="btn ghost" href={`/produto/${p.slug}`}>Detalhes</Link><AddToCart p={p}/></div>
 </article>;
}
export function CatalogSkeleton(){
 return <div className="grid" aria-busy="true">{Array.from({length:6}).map((_,i)=>
  <div className="card skeleton" key={i}><div className="sk-line"/><div className="sk-line short"/><div className="sk-line"/></div>)}</div>;
}
