import CustTopbar from "../topbar/CustTopbar";
import "../../UserLayout.css";
import "./AuthCard.css";

/* Page layout for login and registration: the store's top bar, then a centered card.

   Props:
   - title, subtitle: shown at the top of the card
   - step, totalSteps: show "Step 2 of 4" and a progress bar (registration)
   - wide: a wider card for two-column forms
   - children: the form */
function AuthCard({title,subtitle,step,totalSteps,wide,children}){
    return (
        <div className="cust-layout">
            <CustTopbar/>
            <main className="auth-page">
                <div className={wide?"auth-card wide":"auth-card"}>
                    {step&&totalSteps&&(
                        <div className="auth-steps">
                            <p>Step {step} of {totalSteps}</p>
                            <div className="auth-steps-bar" aria-hidden="true">
                                <span style={{width:(step/totalSteps*100)+"%"}}/>
                            </div>
                        </div>
                    )}
                    <h1>{title}</h1>
                    {subtitle&&<p className="auth-subtitle">{subtitle}</p>}
                    {children}
                </div>
            </main>
        </div>
    );
}

export default AuthCard;
