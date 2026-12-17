import {useState,useEffect} from "react";
import "./CustomerDetails.css";
import authClient from "../../../api/auth/authClient.js";
import {useLocalStorage} from "../../../hooks/useLocalStorage.js";
import {useModal} from "../../../hooks/useModal.jsx";
function CustomerAddresses({customer,onBack}){
  const [token]=useLocalStorage("token",null);
  const [shipping,setShipping]=useState([]);
  const [billing,setBilling]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [editingType,setEditingType]=useState("");
  const [editingId,setEditingId]=useState(null);
  const [saving,setSaving]=useState(false);
  const {modal,showMessage,confirm}=useModal();

  const [form,setForm]=useState({
    street:"",
    city:"",
    province:"",
    country:"",
    postalCode:"",
    isDefault:false
  });

  //Load the customer's saved addresses
  useEffect(()=>{async function loadAddresses(){
      try{
        const headers={Authorization:`Bearer ${token}`};
        const shippingRes=await authClient.get(
          "users/admin/"+customer.id+"/shipping-addresses",
          {headers:headers}
        );
        const billingRes=await authClient.get(
          "users/admin/"+customer.id+"/billing-addresses",
          {headers:headers}
        );
        setShipping(shippingRes.data.data);
        setBilling(billingRes.data.data);
        setError("");
      }catch(err){
        console.log(err);
        setError("Failed to load customer addresses.");
      }
      setLoading(false);
    }
    if(token){
      loadAddresses();
    }else{
      setError("Please log in with an admin account.");
      setLoading(false);
    }
  },[customer.id,token]);

  //Open the form to add or edit an address
  function openForm(type,address=null){
    setEditingType(type);
    setEditingId(address?address.id:null);
    if(address){
      setForm({
        street:address.street,
        city:address.city,
        province:address.province,
        country:address.country,
        postalCode:address.postalCode,
        isDefault:address.isDefault
      });
    }else{
      setForm({
        street:"",
        city:"",
        province:"",
        country:"",
        postalCode:"",
        isDefault:false
      });
    }
  }

  //Update a field in the address form
  function changeField(e){
    const {name,value,type,checked}=e.target;
    setForm({...form,[name]:type==="checkbox"?checked:value});
  }

  //Add or update an address.
  async function saveAddress(e){
    e.preventDefault();

    const data={
      street:form.street.trim(),
      city:form.city.trim(),
      province:form.province.trim(),
      country:form.country.trim(),
      postalCode:form.postalCode.trim(),
      isDefault:form.isDefault
    };

    if(!data.street||!data.city||!data.province||!data.country||!data.postalCode){
      showMessage("Missing information","Please fill in all address fields.");
      return;
    }
    setSaving(true);
    try{
      const url="users/admin/"+customer.id+"/"+editingType;
      const config={
        headers:{Authorization:`Bearer ${token}`}
      };
      let res;
      if(editingId){
        res=await authClient.put(url+"/"+editingId,data,config);
      }else{
        res=await authClient.post(url,data,config);
      }

      if(res.data.success){
        //Reload the updated address list
        const updated=await authClient.get(url,config);
        if(editingType==="shipping-addresses"){
          setShipping(updated.data.data);
        }else{
          setBilling(updated.data.data);
        }
        setEditingType("");
        setEditingId(null);
        showMessage("Address saved","The address was saved successfully.");
      }
    }catch(err){
      console.log(err);
      showMessage("Couldn't save address",err.response?.data?.message||"Failed to save address.");
    }
    setSaving(false);
  }
  //Delete an address
  async function deleteAddress(type,addressId){
    const confirmed=await confirm({
      title:"Delete address?",
      message:"This address will be removed from the customer's account.",
      confirmLabel:"Delete"
    });
    if(!confirmed){
      return;
    }
    try{
      const url="users/admin/"+customer.id+"/"+type;
      const config={headers:{Authorization:`Bearer ${token}`}
      };

      await authClient.delete(url+"/"+addressId,config);
      const res=await authClient.get(url,config);
      if(type==="shipping-addresses"){
        setShipping(res.data.data);
      }else{
        setBilling(res.data.data);
      }

      if(editingType===type&&editingId===addressId){
        setEditingType("");
        setEditingId(null);
      }
      showMessage("Address deleted","The address was deleted successfully.");
    }catch(err){
      console.log(err);
      showMessage("Couldn't delete address",err.response?.data?.message||"Failed to delete address.");
    }
  }

  return (
    <main className="customer-addresses">
      <div className="customers-header addresses-header admin-header-with-back">
        <h1>Customer Addresses</h1>
        <div className="admin-customer-identity">
          <span className="admin-customer-name">{customer.name}</span>
          <span className="admin-customer-email">{customer.email}</span>
        </div>
        <button type="button" className="admin-back-button" onClick={onBack}>← Back</button>
      </div>

      {loading&&<p>Loading addresses...</p>}
      {error!==""&&<p>{error}</p>}

      {!loading&&error===""&&(
        <>
          <div className="addresses-box">
            <h2>Shipping Addresses</h2>

            {shipping.length===0&&<p>No shipping addresses found.</p>}

            <div className="address-list">
            {shipping.map((address)=>(
              <div className="address-item" key={address.id}>
                <p className="address-street">{address.street}</p>
                <p>{address.city}, {address.province}, {address.postalCode}</p>
                <p>{address.country}</p>
                {address.isDefault&&<span className="address-default">Default Address</span>}

                <div className="address-actions">
                  <button type="button" onClick={()=>openForm("shipping-addresses",address)}>
                    Edit
                  </button>
                  <button type="button" onClick={()=>deleteAddress("shipping-addresses",address.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
            </div>

            {shipping.length<3&&(
              <button type="button" className="customer-edit-btn" onClick={()=>openForm("shipping-addresses")}>
                Add Shipping Address
              </button>
            )}
          </div>

          <div className="addresses-box">
            <h2>Billing Addresses</h2>
            {billing.length===0&&<p>No billing addresses found.</p>}
            <div className="address-list">
            {billing.map((address)=>(
              <div className="address-item" key={address.id}>
                <p className="address-street">{address.street}</p>
                <p>{address.city}, {address.province}, {address.postalCode}</p>
                <p>{address.country}</p>
                {address.isDefault&&<span className="address-default">Default Address</span>}

                <div className="address-actions">
                  <button type="button" onClick={()=>openForm("billing-addresses",address)}>
                    Edit
                  </button>
                  <button type="button" onClick={()=>deleteAddress("billing-addresses",address.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
            </div>
            {billing.length<3&&(
              <button type="button"  className="customer-edit-btn" onClick={()=>openForm("billing-addresses")}>
                Add Billing Address
              </button>
            )}
          </div>

          {editingType!==""&&(
            <div className="addresses-box">
              <h2>{editingId?"Edit":"Add"} {editingType==="shipping-addresses"?"Shipping":"Billing"} Address</h2>

              <form className="address-form" onSubmit={saveAddress}>
                <input name="street" placeholder="Street" value={form.street} maxLength={50} required onChange={changeField}/>
                <input name="city" placeholder="City" value={form.city} maxLength={50} required onChange={changeField}/>
                <input name="province" placeholder="Province" value={form.province} maxLength={50} required onChange={changeField}/>
                <input name="country" placeholder="Country" value={form.country} maxLength={50} required onChange={changeField}/>
                <input name="postalCode" placeholder="Postal Code" value={form.postalCode} maxLength={10} required onChange={changeField}/>

                <div className="customer-edit-buttons">
                  <button type="button" onClick={()=>setEditingType("")}>
                    Cancel
                  </button>

                  <button type="submit" disabled={saving}>
                    {saving?"Saving...":"Save"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </>
      )}

      {modal}
    </main>
  );
}

export default CustomerAddresses;