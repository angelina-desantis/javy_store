import {useState,useEffect} from "react";
import authClient from "../../api/auth/authClient.js";
import {useDialog} from "../../hooks/useDialog.js";
import {normalizePostalCode} from "../../utils/postalCode.js";
import "./AddressBook.css";

// The backend allows at most this many addresses of each kind per customer.
export const MAX_ADDRESSES=3;

const EMPTY_FORM={street:"",city:"",province:"",country:"",postalCode:"",isDefault:false};

/* The customer's saved shipping or billing addresses: up to 3, one of them the default.
   Addresses can be added (while under the limit), edited, deleted or made the default.

   Props:
   - kind: "shipping" or "billing" (uses /api/shipping-addresses or /api/billing-addresses)
   - token: the customer's JWT */
function AddressBook({kind,token}){
    const {showMessage,confirm}=useDialog();
    const endpoint=kind+"-addresses";
    const noun=kind==="billing"?"billing address":"shipping address";

    const [addresses,setAddresses]=useState(null);
    const [error,setError]=useState("");
    // null: form closed, "new": adding, or the id of the address being edited.
    const [editing,setEditing]=useState(null);
    const [form,setForm]=useState(EMPTY_FORM);
    const [saving,setSaving]=useState(false);

    const auth={headers:{Authorization:`Bearer ${token}`}};

    async function loadAddresses(){
        try{
            const res=await authClient.get(endpoint,auth);
            // Default address first, then the rest in the order the backend gives.
            const list=(res.data.data||[]).slice().sort((a,b)=>Number(b.isDefault)-Number(a.isDefault));
            setAddresses(list);
            setError("");
            return list;
        }catch(err){
            console.log(err);
            setError("Failed to load your saved addresses.");
            return null;
        }
    }

    useEffect(()=>{
        if(!token){
            return;
        }
        let ignore=false;
        authClient.get(endpoint,{headers:{Authorization:`Bearer ${token}`}})
            .then((res)=>{
                if(!ignore){
                    setAddresses((res.data.data||[]).slice().sort((a,b)=>Number(b.isDefault)-Number(a.isDefault)));
                }
            })
            .catch((err)=>{
                console.log(err);
                if(!ignore){
                    setError("Failed to load your saved addresses.");
                }
            });
        return ()=>{
            ignore=true;
        };
    },[endpoint,token]);

    const list=addresses||[];
    const atLimit=list.length>=MAX_ADDRESSES;

    function openNew(){
        // The first address saved becomes the default.
        setForm({...EMPTY_FORM,isDefault:list.length===0});
        setEditing("new");
    }

    function openEdit(address){
        setForm({
            street:address.street||"",
            city:address.city||"",
            province:address.province||"",
            country:address.country||"",
            postalCode:address.postalCode||"",
            isDefault:!!address.isDefault
        });
        setEditing(address.id);
    }

    function setField(name,value){
        setForm((prev)=>({...prev,[name]:value}));
    }

    async function save(e){
        e.preventDefault();
        if(["street","city","province","country","postalCode"].some((f)=>form[f].trim()==="")){
            showMessage("Missing information","Please fill in every field of the address.");
            return;
        }
        const postalCode=normalizePostalCode(form.postalCode);
        if(!postalCode){
            showMessage("Check your postal code","The postal code is in the incorrect format. (E.g. A1A 1A1)");
            return;
        }

        const data={
            street:form.street.trim(),
            city:form.city.trim(),
            province:form.province.trim(),
            country:form.country.trim(),
            postalCode,
            isDefault:form.isDefault
        };

        setSaving(true);
        try{
            if(editing==="new"){
                await authClient.post(endpoint,data,auth);
            }else{
                await authClient.put(endpoint+"/"+editing,data,auth);
            }
            await loadAddresses();
            setEditing(null);
            showMessage("Address saved","Your "+noun+" was saved.");
        }catch(err){
            console.log(err);
            showMessage("Couldn't save address",err.response?.data?.message||"Failed to save your "+noun+". Please try again.");
        }
        setSaving(false);
    }

    async function remove(address){
        const ok=await confirm({
            title:"Delete address?",
            message:address.street+", "+address.city+" will be removed from your saved "+noun+"es.",
            confirmLabel:"Delete"
        });
        if(!ok){
            return;
        }
        try{
            await authClient.delete(endpoint+"/"+address.id,auth);
            if(editing===address.id){
                setEditing(null);
            }
            await loadAddresses();
        }catch(err){
            console.log(err);
            showMessage("Couldn't delete address",err.response?.data?.message||"Failed to delete the address. Please try again.");
        }
    }

    async function makeDefault(address){
        try{
            await authClient.put(endpoint+"/"+address.id,{
                street:address.street,
                city:address.city,
                province:address.province,
                country:address.country,
                postalCode:address.postalCode,
                isDefault:true
            },auth);
            await loadAddresses();
        }catch(err){
            console.log(err);
            showMessage("Couldn't update address",err.response?.data?.message||"Failed to set the default address. Please try again.");
        }
    }

    const formCard=(
        <form className="profile-card address-form" onSubmit={save}>
            <h2>{editing==="new"?"Add a "+noun[0].toUpperCase()+noun.slice(1):"Edit "+noun[0].toUpperCase()+noun.slice(1)}</h2>
            <div className="profile-form-grid">
                <label className="profile-field wide">
                    <span>Street Address</span>
                    <input type="text" maxLength={50} autoComplete={kind+" street-address"} value={form.street} onChange={(e)=>setField("street",e.target.value)}/>
                </label>
                <label className="profile-field">
                    <span>City</span>
                    <input type="text" maxLength={50} autoComplete={kind+" address-level2"} value={form.city} onChange={(e)=>setField("city",e.target.value)}/>
                </label>
                <label className="profile-field">
                    <span>Province</span>
                    <input type="text" maxLength={50} autoComplete={kind+" address-level1"} value={form.province} onChange={(e)=>setField("province",e.target.value)}/>
                </label>
                <label className="profile-field">
                    <span>Country</span>
                    <input type="text" maxLength={50} autoComplete={kind+" country-name"} value={form.country} onChange={(e)=>setField("country",e.target.value)}/>
                </label>
                <label className="profile-field">
                    <span>Postal Code</span>
                    <input type="text" maxLength={10} placeholder="A1A 1A1" autoComplete={kind+" postal-code"} value={form.postalCode} onChange={(e)=>setField("postalCode",e.target.value)}/>
                </label>
                <label className="address-default-check wide">
                    <input type="checkbox" checked={form.isDefault} onChange={(e)=>setField("isDefault",e.target.checked)}/>
                    <span>Use as my default {noun}</span>
                </label>
            </div>
            <div className="profile-buttons">
                <button type="button" className="profile-btn" onClick={()=>setEditing(null)} disabled={saving}>Cancel</button>
                <button type="submit" className="profile-btn primary" disabled={saving}>{saving?"Saving...":"Save Address"}</button>
            </div>
        </form>
    );

    return (
        <>
            <div className="profile-card">
                <div className="profile-card-header">
                    <h2>Saved Addresses</h2>
                    <p className="profile-muted">{list.length} of {MAX_ADDRESSES} saved</p>
                </div>

                {error!==""&&<p className="profile-muted">{error}</p>}
                {error===""&&addresses===null&&<p className="profile-muted">Loading addresses...</p>}
                {addresses!==null&&list.length===0&&<p className="profile-muted">You have no saved {noun}es yet.</p>}

                {list.length>0&&(
                    <div className="address-tiles">
                        {list.map((address)=>(
                            <div key={address.id} className={editing===address.id?"address-tile editing":"address-tile"}>
                                <div className="address-tile-top">
                                    {address.isDefault?<span className="profile-badge accent">Default</span>:<span/>}
                                </div>
                                <p className="address-tile-street">{address.street}</p>
                                <p>{address.city}, {address.province} {address.postalCode}</p>
                                <p>{address.country}</p>
                                <div className="address-tile-actions">
                                    <button type="button" className="profile-btn small" onClick={()=>openEdit(address)}>Edit</button>
                                    <button type="button" className="profile-btn danger small" onClick={()=>remove(address)}>Delete</button>
                                    {!address.isDefault&&(
                                        <button type="button" className="profile-link address-make-default" onClick={()=>makeDefault(address)}>Set as default</button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {addresses!==null&&editing===null&&(
                    atLimit?(
                        <p className="address-limit">You can save up to {MAX_ADDRESSES} {noun}es. Delete one to add another.</p>
                    ):(
                        <button type="button" className="profile-btn primary address-add" onClick={openNew}>+ Add {noun}</button>
                    )
                )}
            </div>

            {editing!==null&&formCard}
        </>
    );
}

export default AddressBook;
