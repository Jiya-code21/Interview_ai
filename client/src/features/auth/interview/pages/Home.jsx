import React from 'react'
import "../pages/style/home.scss"
const Home = () => {
  return (
    <div>
      <main className='home'>

        <div className="interview-input-group">

        <div className="left">
              <textarea name="jobDescription" id="jobDescription" placeholder='Enter job description here ...'></textarea>
        </div>
        <div className="right">
<div className="input-group">
    <label htmlFor="resume">Upload Resume</label>
    <input type="file" name="resume" id="resume" accept=".pdf,.doc,.docx" />
</div>


<div className="input-group">
    <label htmlFor="selfDescription">Upload Self Description</label>
    <textarea name="selfDescription" id="selfDescription" placeholder='Enter self description here ...'></textarea>
</div>

<button className="generate-btn">Generate Interview Report</button>
        </div>
        </div>


      

      </main>
    </div>
  )
}

export default Home
