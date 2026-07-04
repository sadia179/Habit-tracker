const addHabitBtn=document.getElementById("add-habit-btn");
const main=document.querySelector("main");
const onTrackSpan=document.getElementById("on-track");
const completedHabitsSpan=document.getElementById("completed-habits");
const expectedHabitsSpan=document.getElementById("expected-habits");
const completionRateSpan=document.getElementById("completion-rate");
const addHabitModal=document.getElementById("add-habit-modal");
const habitName=document.getElementById("habit-name");
const frequencyTypeDaily=document.getElementById("daily");
const xTimesPerWeek=document.getElementById("x-times-per-week");
const timesPerWeek=document.getElementById("times-per-week");
const startingDate=document.getElementById("start-date");
const cancelBtn=document.getElementById("cancel-btn");
const addConfirmBtn=document.getElementById("add-confirm-btn");
const body=document.querySelector("body");
const habitNameContainer=document.getElementById("habit-name-container");
const frequencyTypeContainer=document.getElementById("frequency-type-container");
const timesPerWeekContainer=document.getElementById("times-per-week-container");
const formBtnContainer=document.getElementById("form-btn-container");
const startingDateContainer=document.querySelector(".starting-date-container");
const totalHabitsContainer=document.getElementById("total-habits");
const overlay = document.getElementById("overlay");


const openOrCloseModal=()=>{
  addHabitModal.classList.toggle("hidden");
  overlay.classList.toggle("hidden");
}

overlay.addEventListener("click",openOrCloseModal);

addHabitBtn.addEventListener("click",()=>{
  openOrCloseModal();
});

habitName.addEventListener("click",()=>disappearErrorMsg());
timesPerWeek.addEventListener("click",()=>disappearErrorMsg());
xTimesPerWeek.addEventListener("click",()=>{
  timesPerWeekContainer.classList.remove("hidden");
  disappearErrorMsg();
});
frequencyTypeDaily.addEventListener("click",()=>{
  timesPerWeekContainer.classList.add("hidden");
  disappearErrorMsg();
}); 
cancelBtn.addEventListener("click",()=>{
  startingDateContainer.classList.toggle("hidden");
  openOrCloseModal();
  disappearErrorMsg();
  clearModal();
  removeDeleteBtn();
  addAddBtn_RemoveSaveEditBtn();
});  


const calculateExpectedDays=(frequency,startDate)=>{
  let expectedDays=Math.floor((new Date()-new Date(startDate)) / (1000*60*60*24)) + 1;
  if(expectedDays<=0){
     expectedDays=0;
     return expectedDays;
  }
  if(frequency!=="Daily" && expectedDays>=7){
    expectedDays=Math.floor(expectedDays/7)*Number(frequency.split(" ")[0]);
  }else if(frequency!=="Daily"){
    expectedDays=Math.min(expectedDays,Number(frequency.split(" ")[0]));
  }
  return expectedDays;
}


const addHabit=(id,habitTitle,frequency,startDate,completedArr)=>{
  const habit=document.createElement("div");
  habit.id=`${id}`;
  const expectedDays=calculateExpectedDays(frequency,startDate)

  const completed = Array.isArray(completedArr) ? completedArr.length : completedArr;
  habit.innerHTML=`
        <div class="card-header">
          <div class="left-side">
              <div class="habit-title-container"><h3>${habitTitle}</h3></div>
              <div class="frequency-container"><p class="frequency">Frequency: ${frequency}</p></div>
          </div>
          <div class="circle-prgs-container"></div>
        </div>
        <div><span class="calender-icon"><img src="assets/calendar.png"> </span><p> Started: <span class="started-date">${startDate}</span></p></div>
        <div><span class="expected-icon"><img src="assets/clock.png"> </span><p> Expected: <span class="expected-days">${expectedDays}</span> days</p></div>
        <div><span class="right-icon"><img src="assets/correct.png"> </span><p id="completed-days-${id}"> Completed: <span class="completed-days">${completed}</span> days</p></div>
        <div><span class="progress-icon"><img src="assets/progress.png"> </span><p id="progress-${id}">Progress:<span class="progress" >${expectedDays<=0?" Not started yet":Math.min(Math.round((Number(completed) / expectedDays) * 100),100)+"%"}</span></p></div>
        <div class="habit-card-btns"><button type="button" class="complete-today-btn" id="complete-${id}">Complete Today</button><button type="button" class="edit-btn" id="edit-${id}"><span class="edit-icon"><img src="assets/edit.png"></span> Edit</button></div>
        `;

  main.appendChild(habit);
}



const addHabitToLocalStorage=(id,habitTitle,frequency,startDate,completed)=>{
  const habitData={id:id,
                   title:habitTitle,
                   frequency:frequency,
                   startDate:startDate,
                   completed:completed
                  };
                  
  const habits=JSON.parse(localStorage.getItem("habits"))||[];
  habits.push(habitData);
  localStorage.setItem("habits",JSON.stringify(habits));
}

const showErrorMsg=(element,msg)=>{
  if(element.querySelector(".error-msg")) return;

  const msgEl=document.createElement("p");
  msgEl.textContent=msg;
  msgEl.classList.add("error-msg");
  element.appendChild(msgEl);
}
const disappearErrorMsg=()=>document.querySelectorAll(".error-msg").forEach(el => el.remove());



addConfirmBtn.addEventListener("click",()=>{
  const selectedFrequencyType = document.querySelector('input[name="frequency"]:checked');
  const id=Date.now();
  const habitTitle=habitName.value.trim();
  const today=new Date().toLocaleDateString("en-CA");
  if(habitTitle===""){
    showErrorMsg(habitNameContainer,'please enter a habit name!');
    return;
  }else if(!selectedFrequencyType){
    showErrorMsg(frequencyTypeContainer,'please select a frequency type!')
    return;
  }else if(selectedFrequencyType.value!="Daily" && (Number(timesPerWeek.value)<=0 ||Number(timesPerWeek.value)>7 ||!Number.isInteger(Number(timesPerWeek.value)))){
    showErrorMsg(timesPerWeekContainer,'please enter an integer number greater than 0 and smaller or equal to 7!');
    return;
  }else if(startingDate.value && startingDate.value < today){
    showErrorMsg(startingDateContainer,"You can't give a date before today!");
    return;
  }
  const frequency=selectedFrequencyType.value==="Daily"?"Daily":timesPerWeek.value+" times per week";
  const startDate=startingDate.value?startingDate.value:today;
  addHabit(id,habitTitle,frequency,startDate,0);
  addHabitToLocalStorage(id,habitTitle,frequency,startDate,[]);
  totalHabitsContainer.textContent=calculateTotalHabit();
  disappearErrorMsg();
  openOrCloseModal();
  clearModal();
  calculateOnTrackHabits();
  calculateWeeklyCompleted();
  calculateWeeklyExpected();
  calculateWeeklyProgress();
  const element=document.getElementById(id);
  addCircularProgressBar(element);
})


window.addEventListener("DOMContentLoaded",()=>{
  const habits=JSON.parse(localStorage.getItem("habits"))||[];
  if(habits.length===0){
    return;
  }
  habits.forEach(habit=>{
      const {id,title,frequency,startDate,completed}=habit;
      addHabit(id,title,frequency,startDate,completed);
      const element=document.getElementById(id);
      addCircularProgressBar(element);
  });
  totalHabitsContainer.textContent=calculateTotalHabit();
  calculateOnTrackHabits();
  calculateWeeklyCompleted();
  calculateWeeklyExpected();
  calculateWeeklyProgress();
});



const addDeleteBtn=(id)=>{
  const deleteBtn=document.createElement("button");
  deleteBtn.textContent="Delete";
  deleteBtn.id=`delete-${id}`;
  deleteBtn.classList.add("delete-btn");
  formBtnContainer.appendChild(deleteBtn);
}



const removeDeleteBtn=()=>{
  const existingDeleteBtn = formBtnContainer.querySelector(".delete-btn");
  if(!existingDeleteBtn) return;
  existingDeleteBtn.remove()
}


const addAddBtn_RemoveSaveEditBtn=()=>{
  const saveEditBtn=formBtnContainer.querySelector(".save-edit-btn");
  if(!saveEditBtn) return;
  saveEditBtn.remove();
  addConfirmBtn.classList.remove("hidden");
}


const removeAddBtn_AddSaveEditBtn=id=>{
  addConfirmBtn.classList.add("hidden"); 
  const saveEditBtn=document.createElement("button");
  saveEditBtn.textContent="Save Edit";
  saveEditBtn.id=`save-edit-btn-${id}`;
  saveEditBtn.classList.add("save-edit-btn");
  formBtnContainer.appendChild(saveEditBtn);
}



main.addEventListener("click", event => {

  const editBtn = event.target.closest(".edit-btn");
  const completeTodayBtn=event.target.closest(".complete-today-btn");
  if (!editBtn && !completeTodayBtn) return;


  if(editBtn){
  
    const id = editBtn.id.slice(5);
    addDeleteBtn(id);
    openOrCloseModal();


    const habits = JSON.parse(localStorage.getItem("habits")) || [];
    const habit = habits.find(habit => habit.id == id);

    if (!habit) return;

    habitName.value = habit.title;

    if (habit.frequency === "Daily") {
      frequencyTypeDaily.checked = true;
      timesPerWeekContainer.classList.add("hidden");
    } else {
      xTimesPerWeek.checked = true;
      timesPerWeekContainer.classList.remove("hidden");
      timesPerWeek.value = habit.frequency.split(" ")[0];
    }
    startingDateContainer.classList.add("hidden");
    removeAddBtn_AddSaveEditBtn(id);
  }else{
    const id = completeTodayBtn.id.slice(9);    
    const habits = JSON.parse(localStorage.getItem("habits")) || [];
    const habit = habits.find(habit => habit.id == id);
    const today=new Date().toLocaleDateString("en-CA");
    const completedHabit=document.getElementById(id);
    const startedDate=completedHabit.querySelector(".started-date").textContent;
    if(startedDate>today){
      const oldNotStartedMsg=completedHabit.querySelector(".not-started-msg");
      if(oldNotStartedMsg){
        oldNotStartedMsg.remove();
      }
      const notStartedMsg = document.createElement("p");
      notStartedMsg.textContent = "This habit has not started yet!";
      notStartedMsg.classList.add("not-started-msg");

      completedHabit.appendChild(notStartedMsg);

      setTimeout(() => {
          notStartedMsg.remove();
      }, 1500);

      return;
    }
    if(habit.completed.includes(today)){
      const beforeCompletionMsg=completedHabit.querySelector(".completion-msg");
      if(beforeCompletionMsg){
        beforeCompletionMsg.remove();
      }
      const completionMsg = document.createElement("p");
      completionMsg.textContent = "You have completed this today!";
      completionMsg.classList.add("completion-msg");

      completedHabit.appendChild(completionMsg);

      setTimeout(() => {
          completionMsg.remove();
      }, 1500);

      return;
    }
    habit.completed.push(today);
    localStorage.setItem("habits",JSON.stringify(habits));
    const completedEl=completedHabit.querySelector(".completed-days");
    const expectedDaysEl=completedHabit.querySelector(".expected-days");
    completedEl.textContent=Number(completedEl.textContent)+1;
    const progressEl=completedHabit.querySelector(".progress");
    progressEl.textContent=Math.min(Math.round((Number(completedEl.textContent)/Number(expectedDaysEl.textContent))*100),100)+"%";
    calculateOnTrackHabits();
    calculateWeeklyCompleted();
    calculateWeeklyProgress();
    addCircularProgressBar(completedHabit);
  }

});



const clearModal=()=>{
  habitName.value = '';
  xTimesPerWeek.checked = false;
  frequencyTypeDaily.checked = false;
  timesPerWeekContainer.classList.add("hidden");  
  timesPerWeek.value ='';    
  startingDate.value="";
}


const deleteHabit=(id)=>{
  const deletedHabit=document.getElementById(id);
  deletedHabit.remove();
}

const deleteFromLocalStorage=id=>{
  const habits = JSON.parse(localStorage.getItem("habits")) || [];
  const restHabits = habits.filter(habit => habit.id != id);
  localStorage.setItem("habits",JSON.stringify(restHabits));
}




formBtnContainer.addEventListener("click",event=>{
  if(!event.target.closest(".delete-btn") && !event.target.closest(".save-edit-btn")) return;
  const deleteBtn=event.target.closest(".delete-btn");
  const saveBtn = event.target.closest(".save-edit-btn");


  if(event.target.closest(".delete-btn")){
    const id=deleteBtn.id.slice(7);
    deleteHabit(id);
    deleteFromLocalStorage(id);
    totalHabitsContainer.textContent=calculateTotalHabit();
  }else if(event.target.closest(".save-edit-btn")){
     const id = saveBtn.id.slice(14);
     const habits=JSON.parse(localStorage.getItem("habits"))||[];
     const previousHabit=habits.find(habit=>habit.id==id);
     const startDate=previousHabit.startDate;
     const editedTitle=habitName.value.trim();
     const selectedFrequencyType=document.querySelector('input[name="frequency"]:checked');
     if(editedTitle===""){
       showErrorMsg(habitNameContainer,'please enter a habit name!');
       return;
     }else if(!selectedFrequencyType){
       showErrorMsg(frequencyTypeContainer,'please select a frequency type!')
       return;
     }else if(selectedFrequencyType.value!="Daily" && (Number(timesPerWeek.value)<=0 ||Number(timesPerWeek.value)>7 ||!Number.isInteger(Number(timesPerWeek.value)))){
       showErrorMsg(timesPerWeekContainer,'please enter an integer number greater than 0 and smaller or equal to 7!');
       return;
     }
     const frequency=selectedFrequencyType.value==="Daily"?"Daily":timesPerWeek.value+" times per week";
     const expectedDays=calculateExpectedDays(frequency,startDate);
     saveEdit(id,editedTitle,frequency,expectedDays);
     saveEditedHabitToLS(id,editedTitle,frequency);
     const element=document.getElementById(id);
     addCircularProgressBar(element);

   }

  startingDateContainer.classList.remove("hidden");
  removeDeleteBtn();
  disappearErrorMsg();
  clearModal();
  openOrCloseModal();  
  addAddBtn_RemoveSaveEditBtn();
  calculateOnTrackHabits();
  calculateWeeklyCompleted();
  calculateWeeklyExpected();
  calculateWeeklyProgress();
});




const saveEdit=(id,newTitle,frequency,expectedDays)=>{
  const editedHabit=document.getElementById(id);
  const editedFrequency=editedHabit.querySelector(".frequency");
  const editedTitle=editedHabit.querySelector("h3");
  const expectedDaysEl=editedHabit.querySelector(".expected-days");
  expectedDaysEl.textContent=expectedDays;
  editedFrequency.textContent="Frequency: "+frequency;
  editedTitle.textContent=newTitle;
  const progress=editedHabit.querySelector(".progress");
  const completed=editedHabit.querySelector(".completed-days").textContent;
  progress.textContent = `${expectedDays <= 0 ? " Not started yet" : Math.min(Math.round((Number(completed) / expectedDays) * 100),100) + "%"}`;
};


const saveEditedHabitToLS=(id,editedTitle,frequency)=>{
  const habits=JSON.parse(localStorage.getItem("habits"))||[];
  if(habits.length===0) return;
  const editedHabit=habits.find(habit=>habit.id==id);
  editedHabit.title=editedTitle;
  editedHabit.frequency=frequency;
  localStorage.setItem("habits",JSON.stringify(habits));
}



const calculateTotalHabit=()=>{
  const habits=JSON.parse(localStorage.getItem("habits"))||[];
  return habits.length;
}





const calculateOnTrackHabits=()=>{
 const habits=JSON.parse(localStorage.getItem("habits"))||[];
 let onTrackHabitsNum=0;
 habits.forEach(habit=>{
   let habitEl=document.getElementById(habit.id);
   if(!habitEl) return;
   let progressEl=habitEl.querySelector(".progress");
   let progressPersentage=progressEl.textContent.replace("%","");

   if(Number(progressPersentage) && Number(progressPersentage)===100){
      onTrackHabitsNum++;
   }
   
 });
  onTrackSpan.textContent=onTrackHabitsNum;
}






const calculateWeeklyCompleted=()=>{
 const habits=JSON.parse(localStorage.getItem("habits"))||[];
 let today=new Date();
 today.setHours(0,0,0,0);


 let todayWeekDay=today.getDay();

 const calculationStrtDate = new Date(today);

 const diff = (today.getDay() + 2) % 7;
 calculationStrtDate.setDate(today.getDate() - diff);

 let sumOfCompletedDays=0;



 habits.forEach(habit=>{

   const habitStart = new Date(habit.startDate);
   habitStart.setHours(0,0,0,0);

   if(habitStart <= today){
     let allComplete=habit.completed;
     let completedThisWeek=allComplete.filter(completedDate=>{
       const completed = new Date(completedDate);
       completed.setHours(0,0,0,0);
       return completed >= calculationStrtDate && completed <= today;
     });
     sumOfCompletedDays+=completedThisWeek.length;
   }
 });

  completedHabitsSpan.textContent=sumOfCompletedDays;
}







const calculateWeeklyProgress=()=>{
  const completed = Number(completedHabitsSpan.textContent);
  const expected = Number(expectedHabitsSpan.textContent);

  const weeklyProgress = expected === 0
    ? 0
    : Math.min(Math.round((completed / expected) * 100),100);

  completionRateSpan.textContent = weeklyProgress + " %";

  const progressBar=document.querySelector(".progress-bar");
  progressBar.style.width=weeklyProgress + "%";
}





const calculateWeeklyExpected=()=>{
  let today=new Date(); 
  today.setHours(0,0,0,0); 

  let lastFriday=new Date(today); 
  const diff = (today.getDay() + 2) % 7;
  lastFriday.setDate(today.getDate() - diff);


  const nextFriday = new Date(lastFriday);
  nextFriday.setDate(lastFriday.getDate() + 6);

  let sumOfExpectedDays=0; 
  const habits=JSON.parse(localStorage.getItem("habits"))||[]; 

  const presentContinuingHabits = habits.filter(habit => {
    const habitStrtDate = new Date(habit.startDate);
    habitStrtDate.setHours(0,0,0,0);
    return habitStrtDate <= today;
  });


  presentContinuingHabits.forEach(habit=>{
    const habitStrtDate = new Date(habit.startDate);
    habitStrtDate.setHours(0,0,0,0); 
    let expectedDays=0;

    if(habitStrtDate<=lastFriday){ 
      expectedDays=habit.frequency==="Daily"?7:Number(habit.frequency.split(" ")[0]); 
    }else{ 
      let leftDaysInThisWeek= Math.floor((nextFriday - habitStrtDate) / (1000*60*60*24)) + 1; 
      let expectedInAWeek=habit.frequency==="Daily"?7:Number(habit.frequency.split(" ")[0]);
      expectedDays=Math.min(leftDaysInThisWeek,expectedInAWeek)
    } 
    sumOfExpectedDays+=expectedDays; 
   }); 


  expectedHabitsSpan.textContent=sumOfExpectedDays; 
}






const addCircularProgressBar=(element)=>{

  if(element.querySelector(".circle-prgs-container")){
    element.querySelector(".circle-prgs-container").innerHTML="";
  }

  const progress = element.querySelector(".progress");
  if(!progress) return;
  const percent = Number(progress.textContent.replace("%",""));

  if (isNaN(percent)) return;

  const radius = 30;
  const circumference = 2 * Math.PI * radius;

  const circleProgressBar=element.querySelector(".circle-prgs-container");

  circleProgressBar.innerHTML=`
  <svg height="80" width="80">
    <circle cx="40" cy="40" r="${radius}" class="progress-bg"></circle>
    <circle cx="40" cy="40" r="${radius}" class="main-progress-bar"></circle>
  </svg>
  <span class="progress-text">${percent}%</span>
  `;


  const circle=circleProgressBar.querySelector(".main-progress-bar");

  circle.style.strokeDasharray=circumference;

  const offset=circumference-(percent/100)*circumference;

  circle.style.strokeDashoffset=offset;

   
  const mainProgressBar=element.querySelector(".main-progress-bar");
  const mainProgressText=element.querySelector(".progress-text");


 if (percent <= 40 && percent !=0) {

  mainProgressBar.style.stroke = "#f5970b";
  mainProgressText.style.color = "#f5970b";

} else if (percent > 40 && percent !=0) {

  mainProgressBar.style.stroke = "#6E8BFF";
  mainProgressText.style.color = "#6E8BFF";

} 
}



















