"use client";
import { useState } from "react";
import "./globals.css";

export default function Page() {
  const [form, setForm] = useState({"name": "", "email": ""});
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };
  
  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      
      const data = await res.json();
      
      if (data.success) {
        setDone(true);
        setForm({"name": "", "email": ""});
      } else {
        setError("Submission failed. Please try again.");
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }
  
  return (
    <div>
      <nav className="glass" style={{position:"fixed",top:0,width:"100%",padding:"16px 0",zIndex:50,background:"rgba(102,126,234,0.9)",backdropFilter:"blur(12px)"}}>
        <div className="container" style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <h1 className="gradient-text" style={{fontSize:24,fontWeight:700}}>E-commerce App with Stripe</h1>
          <div style={{display:"flex",gap:24}}>
            <a href="#features" style={{color:"white",textDecoration:"none"}}>Features</a>
            <a href="#pricing" style={{color:"white",textDecoration:"none"}}>Pricing</a>
            <a href="#testimonials" style={{color:"white",textDecoration:"none"}}>Reviews</a>
            <a href="#faq" style={{color:"white",textDecoration:"none"}}>FAQ</a>
            <a href="#contact" style={{color:"white",textDecoration:"none"}}>Contact</a>
          </div>
        </div>
      </nav>

      <main style={{paddingTop:80}}>
        <section style={{textAlign:"center",padding:"120px 24px",minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div className="container">
            <h1 style={{fontSize:64,fontWeight:900,marginBottom:24,lineHeight:1.2}}>Build Seamless E-commerce Apps with Stripe Integration</h1>
            <p style={{fontSize:24,opacity:0.9,marginBottom:40,maxWidth:800,margin:"0 auto 40px"}}>Create powerful, scalable, and secure e-commerce solutions that redefine payment processing for modern businesses.</p>
            <button style={{padding:"16px 48px",fontSize:18,fontWeight:700,background:"rgba(255,255,255,0.3)",border:"none",borderRadius:12,cursor:"pointer",color:"white"}}>Get Started Today</button>
          </div>
        </section>

        <section id="features" className="container" style={{padding:"80px 24px"}}>
          <h2 className="gradient-text" style={{fontSize:48,textAlign:"center",marginBottom:48}}>Features</h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(300px, 1fr))",gap:32}}>
            <div className="glass" style={{padding:32,textAlign:"center"}}><div style={{fontSize:48,marginBottom:16}}>🚀</div><h3 style={{fontSize:20,marginBottom:12}}>Lightning Fast Checkout</h3><p style={{opacity:0.8}}>Enable customers to process payments seamlessly with prebuilt Stripe checkout UI. Ensure a frictionl</p></div>
          <div className="glass" style={{padding:32,textAlign:"center"}}><div style={{fontSize:48,marginBottom:16}}>🔒</div><h3 style={{fontSize:20,marginBottom:12}}>Secure Payment Processing</h3><p style={{opacity:0.8}}>Stripe’s advanced security features, including encryption and fraud detection, ensure every transact</p></div>
          <div className="glass" style={{padding:32,textAlign:"center"}}><div style={{fontSize:48,marginBottom:16}}>🌍</div><h3 style={{fontSize:20,marginBottom:12}}>Global Payment Options</h3><p style={{opacity:0.8}}>Support for multiple payment methods like credit/debit cards, digital wallets, and international cur</p></div>
          <div className="glass" style={{padding:32,textAlign:"center"}}><div style={{fontSize:48,marginBottom:16}}>💻</div><h3 style={{fontSize:20,marginBottom:12}}>Easy Integration</h3><p style={{opacity:0.8}}>Integrate Stripe APIs seamlessly into your app with developer-friendly documentation, reducing imple</p></div>
          <div className="glass" style={{padding:32,textAlign:"center"}}><div style={{fontSize:48,marginBottom:16}}>📊</div><h3 style={{fontSize:20,marginBottom:12}}>Real-Time Insights</h3><p style={{opacity:0.8}}>Track performance metrics, monitor transactions, and generate reports using Stripe’s comprehensive d</p></div>
          <div className="glass" style={{padding:32,textAlign:"center"}}><div style={{fontSize:48,marginBottom:16}}>🛍️</div><h3 style={{fontSize:20,marginBottom:12}}>Scalable E-commerce Architecture</h3><p style={{opacity:0.8}}>Designed with headless commerce in mind, the app allows flexibility in building dynamic e-commerce s</p></div>
          <div className="glass" style={{padding:32,textAlign:"center"}}><div style={{fontSize:48,marginBottom:16}}>🤝</div><h3 style={{fontSize:20,marginBottom:12}}>Integration with Leading Platforms</h3><p style={{opacity:0.8}}>Connect with apps like Adobe Commerce, Salesforce CPQ, and NetSuite via Stripe App Marketplace for e</p></div>
          <div className="glass" style={{padding:32,textAlign:"center"}}><div style={{fontSize:48,marginBottom:16}}>📱</div><h3 style={{fontSize:20,marginBottom:12}}>Mobile-Friendly Solutions</h3><p style={{opacity:0.8}}>Create a mobile-responsive and user-friendly checkout experience to cater to the growing mobile shop</p></div>
          </div>
        </section>

        <section id="pricing" className="container" style={{padding:"80px 24px"}}>
          <h2 className="gradient-text" style={{fontSize:48,textAlign:"center",marginBottom:48}}>Pricing</h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(300px, 1fr))",gap:32}}>
            <div className="glass" style={{padding:48,textAlign:"center"}}><h3 style={{fontSize:32,marginBottom:16}}>Starter</h3><div style={{fontSize:48,fontWeight:900,marginBottom:24}}>$29<span style={{fontSize:16,opacity:0.7}}>//month</span></div><ul style={{listStyle:"none",marginBottom:32,textAlign:"left"}}><li style={{padding:8}}>✓ Stripe integration</li><li style={{padding:8}}>✓ Prebuilt checkout UI</li><li style={{padding:8}}>✓ Basic analytics</li><li style={{padding:8}}>✓ Standard support</li><li style={{padding:8}}>✓ Global payment options</li></ul><button style={{background:"rgba(255,255,255,0.3)"}}>Get Started</button></div>
          <div className="glass" style={{padding:48,textAlign:"center"}}><h3 style={{fontSize:32,marginBottom:16}}>Professional</h3><div style={{fontSize:48,fontWeight:900,marginBottom:24}}>$79<span style={{fontSize:16,opacity:0.7}}>//month</span></div><ul style={{listStyle:"none",marginBottom:32,textAlign:"left"}}><li style={{padding:8}}>✓ Advanced analytics</li><li style={{padding:8}}>✓ Headless commerce</li><li style={{padding:8}}>✓ Custom integrations</li><li style={{padding:8}}>✓ Premium support</li><li style={{padding:8}}>✓ Mobile optimizations</li></ul><button style={{background:"rgba(255,255,255,0.3)"}}>Get Started</button></div>
          <div className="glass" style={{padding:48,textAlign:"center"}}><h3 style={{fontSize:32,marginBottom:16}}>Enterprise</h3><div style={{fontSize:48,fontWeight:900,marginBottom:24}}>$199<span style={{fontSize:16,opacity:0.7}}>//month</span></div><ul style={{listStyle:"none",marginBottom:32,textAlign:"left"}}><li style={{padding:8}}>✓ Platform connectivity</li><li style={{padding:8}}>✓ Custom reports</li><li style={{padding:8}}>✓ Dedicated account manager</li><li style={{padding:8}}>✓ API priority access</li><li style={{padding:8}}>✓ Enterprise-grade security</li></ul><button style={{background:"rgba(255,255,255,0.3)"}}>Get Started</button></div>
          </div>
        </section>

        <section id="testimonials" className="container" style={{padding:"80px 24px"}}>
          <h2 className="gradient-text" style={{fontSize:48,textAlign:"center",marginBottom:48}}>Testimonials</h2>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit, minmax(300px, 1fr))",gap:32}}>
            <div className="glass" style={{padding:32}}><div style={{fontSize:20,color:"#fbbf24",marginBottom:16}}>★★★★★</div><p style={{fontStyle:"italic",marginBottom:20}}>Integrating Stripe with our e-commerce app was seamless. The global payment options helped us reach customers worldwide!</p><div><strong>Jane Smith</strong> - CEO</div></div>
          <div className="glass" style={{padding:32}}><div style={{fontSize:20,color:"#fbbf24",marginBottom:16}}>★★★★★</div><p style={{fontStyle:"italic",marginBottom:20}}>Stripe's headless commerce solutions allowed us to customize our app architecture effortlessly while scaling efficiently.</p><div><strong>John Doe</strong> - CTO</div></div>
          </div>
        </section>

        <section id="faq" className="container" style={{padding:"80px 24px"}}>
          <h2 className="gradient-text" style={{fontSize:48,textAlign:"center",marginBottom:48}}>FAQ</h2>
          <div>
            <div className="glass" style={{padding:24,marginBottom:16}}><h3 style={{fontSize:18,marginBottom:12}}>How long does Stripe integration take?</h3><p style={{opacity:0.8}}>Stripe integration is developer-friendly and can be completed within hours using prebuilt APIs and UI kits.</p></div>
          <div className="glass" style={{padding:24,marginBottom:16}}><h3 style={{fontSize:18,marginBottom:12}}>Can I accept international payments?</h3><p style={{opacity:0.8}}>Yes, Stripe supports multiple currencies and payment methods, enabling businesses to serve customers globally.</p></div>
          </div>
        </section>

        <section id="contact" className="container" style={{padding:"80px 24px",maxWidth:600}}>
          <h2 className="gradient-text" style={{fontSize:48,textAlign:"center",marginBottom:48}}>Contact Us</h2>
          <div className="glass">
            {done ? (
              <div style={{textAlign:"center"}}>
                <h2 style={{fontSize:32,marginBottom:16}}>✓ Thank You!</h2>
                <p style={{marginBottom:24}}>We'll be in touch soon.</p>
                <button onClick={() => setDone(false)}>Submit Another</button>
              </div>
            ) : (
              <form onSubmit={submit}>
                                <div style={{marginBottom:16}}><label style={{display:"block",marginBottom:8,fontWeight:600}}>Your Name</label><input type="text" name="name" placeholder="" required={true} value={form.name} onChange={handleChange} /></div>
                                <div style={{marginBottom:16}}><label style={{display:"block",marginBottom:8,fontWeight:600}}>Your Email</label><input type="email" name="email" placeholder="" required={true} value={form.email} onChange={handleChange} /></div>
                
                {error && <div style={{padding:16,background:"#ef4444",borderRadius:8,marginBottom:16,marginTop:16}}>{error}</div>}
                
                <button type="submit" disabled={loading} style={{marginTop:24,opacity:loading?0.5:1}}>
                  {loading ? "Submitting..." : "Submit"}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <footer className="glass" style={{padding:"48px 24px",textAlign:"center",marginTop:80}}>
        <p>© 2024 E-commerce App with Stripe - Built with AI</p>
      </footer>
    </div>
  );
}
