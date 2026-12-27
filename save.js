const K='wonderland-avuu';
export const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{};}catch{return {};}};
export const store=s=>{try{localStorage.setItem(K,JSON.stringify(s));}catch{}};
