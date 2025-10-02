# App Deployment and Usage Guide

## 🔥 Key Highlights of the App
- **Event-driven simulation engine** (not time-driven), making simulations efficient and realistic.
- **Object-oriented design**: Elements and processes are reusable across simulations.
- **Step-by-step simulation mode** with full logs, Excel export, and detailed event tracking.
- **Robust error handling**: Invalid connections are prevented, fails remove related events, and incompatible changes auto-adjust connections.
- **Advanced validation** on forms and elements, ensuring consistency while giving flexibility.
- **Component versatility**: Consumer/Transformer is two components in one, toggleable, though the Consumer can be used as both for simplicity.
- **Scalable outputs**: Results can be sorted, inspected, and exported to Excel (with both simulation and sensor reports).
- **Shareable simulations**: Processes and results can be shared via URL, no login required.
- **Process Screenshots**: It is possible to take a screenshot of the current view of the process.
- **Auto Layout**: Inside the Flow Editor it is possible to reorganize the nodes automatically.

---

## 🚀 Firebase Setup
- Add the authorized domain under **Authentication** in the Firebase console before deploying the app.

---

## 🛠️ App Overview
The app consists of:
- **Frontend:** React + Vite with React Flow  
- **Authentication:** Firebase  
- **Backend:** Express.js  
- **Database:** PostgreSQL  

---

## 💻 Development Instructions
1. Navigate to `/simulator`.
2. Split the terminal into two (one for backend, one for frontend).
3. **Backend setup:**
   - Go to `/backend`.
   - Create a `.env` file with your database credentials.
   - Run: `npm reset-database`.
4. **Frontend setup:**
   - Go to `/frontend`.
   - Create a `.env` file with Firebase credentials.
   - Run: `yarn install`.
5. Return to `/simulator` in both terminals:
   - Run: `make backend` in one.
   - Run: `make frontend` in the other.

---

## 🌐 App Instructions
⚠️ **Important:** Before using the app you must wake up the servers from Render by visiting:  
- [Backend server](https://flowsim-backend.onrender.com)  
- [Frontend server](https://flowsim-frontend.onrender.com)  

After activating both services, you can use the app normally.

### 🔑 User Flow
1. **Login with Google** to access all features.
2. Create a **new project** (name/description unrestricted).
3. Inside a project, create **elements** and **processes**.  
   - Elements are reused across processes.
   - Elements can only be deleted/updated if not in use.
4. In a project tab → create a **process** → Flow Editor opens.

### 🧩 Flow Editor Features
- **Left Menu 1:** Add components & simulation tools.  
- **Left Menu 2:** Manage simulation.  
- **Right Menu:** Edit components.  

### ▶️ Running Simulations
1. Configure simulation parameters in the **Simulations menu**:
   - **Time domain**: seconds, hours, days (for reference).  
   - **End condition**: time limit OR condition (elements produced / sensor trigger).  
2. Start the simulation:
   - **Run to completion**, or  
   - **Step-by-step mode** with logs, Excel data, simulation data, and auto-play option.  

### 📊 Simulation Results
- Results can be **sorted by column**.  
- Click a cell to view each produced element’s info.  
- Download full results as **Excel reports** (simulation + sensor data).  
- Oversized simulations are **stopped automatically** (results & sharing disabled).  

### 🔄 Cloned Processes
- Exact mirrors of their parent process.  
- Share all settings with the original.  

---

## ⚙️ Special Simulation Considerations
- **Event-driven engine**: simulation advances by events, not time.  
- **Consumer/Transformer** is 2 components in 1 using a toggle.  
- **Reference time** is only for user readability to prevent overflow.  
- **Generator on demand** has no cooldown.  
- **Distributions:**  
  - Exponential uses λ (lambda), not 1/λ.  
  - Normal distribution accepts only valid values (mirror symmetry).  
- **Transporter** travel time includes return trip.  
- **Fails:**  
  - Remove events tied to failed components.  
  - Can happen simultaneously in the same component.  
- **Step-by-step logs** show time in both events and Excel output.  
- **Elements are shared** across processes with default values for reuse.  
- **Sensors interval** defines active time, not reading frequency.  
- **Plots** The summarized report has many plots to make it more informative.  

---

## 🔗 Component Connection Rules

| Can connect to          | Queue | Transporter | Selector | C/T | Output |
|--------------------------|-------|-------------|----------|-----|--------|
| **Generator**            | ✅    | X           | X        | X   | ✅     |
| **Generator Demand**     | X     | ✅          | ✅       | ✅  | X      |
| **Queue**                | X     | ✅          | ✅       | ✅  | X      |
| **Transporter**          | ✅    | X           | X        | X   | ✅     |
| **Selector**             | X     | ✅          | ✅       | ✅  | X      |
| **Consumer/Transformer** | ✅    | X           | X        | X   | ✅     |

---

## ✅ Validations and Error Handling
- Invalid connections are **blocked automatically**.  
- Implicit connections are removed when elements become incompatible.  
- A process must always **end with an Output**.  
- **Probabilities** of categorical attributes are normalized if they don’t add up to 1.  
- Extensive form validations ensure stability, while leaving flexibility to users.  
