import authClient from "../auth/authClient.js";

export function checkout(data,token){
    return authClient.post("orders/checkout",data,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    });
}

export function getOrderHistory(token){
    return authClient.get("orders/history",{
        headers:{
            Authorization:`Bearer ${token}`
        }
    });
}

export function getOrderById(orderId,token){
    return authClient.get("orders/"+orderId,{
        headers:{
            Authorization:`Bearer ${token}`
        }
    });
}