"use client";

import { useActionState } from "react";
import { updateProfile } from "@/app/actions/profile";

const interestsList = ["Food", "Hiking", "Nature", "Museums", "History", "Beaches", "Adventure", "Photography", "Shopping", "Culture", "Budget travel", "Nightlife"];
const styleList = ["Relaxed pace", "Packed itinerary", "Early mornings", "Late nights", "Planned", "Spontaneous", "Social", "Independent", "Active", "Easygoing"];

function Checks({ name, options, selected }: { name: string; options: string[]; selected: string[] }) {
  return <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:8}}>{options.map((option) => <label key={option} style={{border:"1px solid #e1e7de",borderRadius:99,padding:"8px 11px",fontSize:11,color:"#506158",display:"flex",gap:7,alignItems:"center"}}><input type="checkbox" name={name} value={option} defaultChecked={selected.includes(option)} />{option}</label>)}</div>;
}

export function ProfileForm({ profile, preferences }: { profile: { displayName: string; homeRegion: string | null; biography: string | null; languages: string[]; interests: string[]; isDiscoverable: boolean }; preferences: { travelStyle: string[]; videoPreference: "OPTIONAL" | "REQUIRED"; showAge: boolean; showBudget: boolean } }) {
  const initialState: { success?: string; error?: string } = {};
  const [state, action, pending] = useActionState(async (_: { success?: string; error?: string }, form: FormData) => updateProfile(form), initialState);
  return <form action={action}>
    {state.error && <div className="form-error" role="alert">{state.error}</div>}{state.success && <div className="notice" role="status">{state.success}</div>}
    <div className="field"><label htmlFor="displayName">Display name</label><input id="displayName" name="displayName" defaultValue={profile.displayName} maxLength={60} required /></div>
    <div className="field"><label htmlFor="homeRegion">Home region <span style={{fontWeight:400}}>(general area only)</span></label><input id="homeRegion" name="homeRegion" defaultValue={profile.homeRegion ?? ""} maxLength={100} placeholder="e.g. Portland, Oregon" /></div>
    <div className="field"><label htmlFor="biography">A little about you</label><textarea id="biography" name="biography" defaultValue={profile.biography ?? ""} maxLength={1000} placeholder="What do you enjoy about being somewhere new?" /></div>
    <div className="field"><label>Languages</label><input name="languages" defaultValue={profile.languages.join(", ")} placeholder="English, Spanish (comma separated)" maxLength={250} /></div>
    <div className="field"><label>What are you into?</label><Checks name="interests" options={interestsList} selected={profile.interests} /></div>
    <div className="field"><label>Your travel style</label><Checks name="travelStyle" options={styleList} selected={preferences.travelStyle} /></div>
    <div className="field"><label htmlFor="videoPreference">Video call preference</label><select id="videoPreference" name="videoPreference" defaultValue={preferences.videoPreference}><option value="OPTIONAL">Optional</option><option value="REQUIRED">Required before a trip commitment</option></select><span style={{fontSize:10,color:"#829087"}}>Your preference will apply to future commitments. Video calls are not yet available in this build.</span></div>
    <div style={{display:"flex",flexWrap:"wrap",gap:18,fontSize:11,color:"#64736b",margin:"19px 0"}}><label><input name="showAge" type="checkbox" defaultChecked={preferences.showAge} /> Show my age range</label><label><input name="showBudget" type="checkbox" defaultChecked={preferences.showBudget} /> Share my budget range</label><label><input name="isDiscoverable" type="checkbox" defaultChecked={profile.isDiscoverable} /> Let verified travelers find my profile</label></div>
    <button className="button" type="submit" disabled={pending}>{pending ? "Saving…" : "Save profile ↗"}</button>
  </form>;
}
