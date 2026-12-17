import {useState} from "react";
import "./AdminProfile.css";
import {useModal} from "../../../hooks/useModal.jsx";

/* The signed-in admin's own profile. First and last name can be edited;
   the email is shown but can't be changed (same as on the customer profile page). */
function AdminProfile({user,onSave}){
  const {modal,showMessage}=useModal();

  // Form values, filled from the user and reset whenever a different version of the user arrives.
  const [firstName,setFirstName]=useState(user?.firstName||"");
  const [lastName,setLastName]=useState(user?.lastName||"");
  const [loadedUser,setLoadedUser]=useState(user);
  const [saving,setSaving]=useState(false);

  if(user!==loadedUser){
    setLoadedUser(user);
    setFirstName(user?.firstName||"");
    setLastName(user?.lastName||"");
  }

  // A null first or last name from the backend counts as an empty field.
  const changed=firstName.trim()!==(user?.firstName||"").trim()||lastName.trim()!==(user?.lastName||"").trim();

  async function handleSubmit(e){
    e.preventDefault();
    if(firstName.trim()===""||lastName.trim()===""){
      showMessage("Missing name","Please enter both a first name and a last name.");
      return;
    }
    setSaving(true);
    await onSave(firstName.trim(),lastName.trim());
    setSaving(false);
  }

  function resetForm(){
    setFirstName(user?.firstName||"");
    setLastName(user?.lastName||"");
  }

  return (
    <main className="admin-profile">
      <div className="admin-profile-header">
        <h1>My Profile</h1>
        <p>Update the name shown on your admin account.</p>
      </div>

      <form className="admin-profile-card" onSubmit={handleSubmit}>
        <h2>Account Details</h2>

        <div className="admin-profile-fields">
          <label>
            <span>First Name</span>
            <input type="text" value={firstName} onChange={(e)=>setFirstName(e.target.value)} placeholder="Add your first name" autoComplete="given-name"/>
          </label>

          <label>
            <span>Last Name</span>
            <input type="text" value={lastName} onChange={(e)=>setLastName(e.target.value)} placeholder="Add your last name" autoComplete="family-name"/>
          </label>

          <label className="admin-profile-wide">
            <span>Email Address</span>
            <input type="email" value={user?.email||""} readOnly aria-describedby="admin-email-note"/>
            <small id="admin-email-note">Your email is used to log in and can't be changed here.</small>
          </label>
        </div>

        <div className="admin-profile-buttons">
          <button type="button" onClick={resetForm} disabled={!changed||saving}>Cancel</button>
          <button type="submit" disabled={!changed||saving}>{saving?"Saving...":"Save Changes"}</button>
        </div>
      </form>

      {modal}
    </main>
  );
}

export default AdminProfile;
