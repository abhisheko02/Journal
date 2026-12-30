const today=new Date();
const dateOptions={
    weekday:"long",
    year:"numeric",
    month:"long",
    day:"numeric"
};
const formattedDate=today.toLocaleDateString("en-US", dateOptions);
const todayElement=document.getElementById("today");
if(todayElement){
    todayElement.textContent=formattedDate;
}
const entryDate=document.getElementById("entryDate");

if(entryDate){
    entryDate.textContent=formattedDate;
}
function startWriting(){
    window.location.href="write.html";

}
function getEntries(){
    return JSON.parse(localStorage.getItem("journalEntries"))||[];

}
function saveEntries(entries){
    localStorage.setItem("journalEntries",JSON.stringify(entries));
}
function escapeHTML(text){
    const div=document.createElement("div");
    div.textContent=text;
    return div.innerHTML;
}
const moodButtons=document.querySelectorAll(".mood");
let selectedMood="";
if(moodButtons.length>0){
    moodButtons.forEach(button=>{
        button.addEventListener("click",()=> {
            moodButtons.forEach(btn=>{btn.classList.remove("selected");    
            });
            button.classList.add("selected");
            selectedMood=button.dataset.mood;
        });
    });
}
const titleInput=document.getElementById("entryTitle");
const contentInput=document.getElementById("entryContent");
const wordCount=document.getElementById("wordCount");
const saveButton=document.getElementById("saveBtn");
function updateWordCount(){
    if (!contentInput||!wordCount){
        return;
    }
    const text=contentInput.value.trim();
    if(text===""){
        wordCount.textContent="0 words";
        return;
    }
    const words=text.split(/\s+/).length;
    wordCount.textContent=`${words}${words===1?"word":"words"}`;
}
if(contentInput){
    contentInput.addEventListener("input",updateWordCount);
}
let editingEntryId=null;
if(titleInput&&contentInput){
    const params=
        new URLSearchParams(window.location.search);
    const editId=params.get("edit");
    if(editId){
        editingEntryId=Number(editId);
        const entries=getEntries();
        const entry=entries.find(
                item=>
                    item.id===editingEntryId
            );
        if(entry){
            titleInput.value=entry.title;
            contentInput.value=entry.content;
            selectedMood=entry.mood;
            moodButtons.forEach(button=>{
                if(
                    button.dataset.mood===entry.mood
                )
                {
                    button.classList.add("selected");
                }
            });
            if(saveButton){
                saveButton.textContent="Update entry";
            }
            updateWordCount();
        }
        else{
            alert("Entry not found.");
            window.location.href="index.html";
        }
    }
}
if(saveButton){
    saveButton.addEventListener("click",() => {
            const title=titleInput.value.trim();
            const content=contentInput.value.trim();
            if(content===""){
                alert("Please write something before saving.");
                return;
            }
            const entries=getEntries();
            if (editingEntryId!==null){
                const index=entries.findIndex(entry=>entry.id===editingEntryId);
                if (index!==-1){
                    entries[index]={
                        ...entries[index],
                        title:title||"Untitled entry",
                        content:content,
                        mood:selectedMood||"neutral"
                    };
                    saveEntries(entries);
                    window.location.href=`entry.html?id=${editingEntryId}`;
                    return;
                }
            }
            const newEntry={
                id:Date.now(),
                title:title||"Untitled entry",
                content:content,
                mood:selectedMood||"neutral",
                date:new Date().toISOString()
            };
            entries.unshift(newEntry);
            saveEntries(entries);
            window.location.href="index.html";
        }
    );
}
const entryList=document.getElementById("entryList");
if(entryList){
    const entries=getEntries();
    if(entries.length===0){
        entryList.innerHTML=`
            <div class="empty-state">
                <p>
                    Your journal is still empty.
                </p>
                <span>
                    Perhaps today is a good day to begin.
                </span>
            </div>
        `;
    }
    else{
        entryList.innerHTML="";
        entries.forEach(entry=>{
            const date=new Date(entry.date);
            const formattedEntryDate=date.toLocaleDateString("en-US",
                    {
                        month:"long",
                        day:"numeric",
                        year:"numeric"
                    }
                );
            let preview=entry.content;
            if(preview.length>180){
                preview=preview.substring(0,180)+"...";
            }
            const card=document.createElement("a");
            card.className="entry-card";
            card.href=`entry.html?id=${entry.id}`;
            card.innerHTML=`
                <div class="entry-top">
                    <span class="entry-date">
                        ${formattedEntryDate}
                    </span>
                    <span class="entry-mood">
                        ${escapeHTML(entry.mood)}
                    </span>
                </div>
                <h3 class="entry-title">
                    ${escapeHTML(entry.title)}
                </h3>
                <p class="entry-preview">
                    ${escapeHTML(preview)}
                </p>
            `;
            entryList.appendChild(card);
        });
    }
}
const entryContainer=document.getElementById("entryContainer");
if(entryContainer){
    const params=new URLSearchParams(window.location.search);
    const entryId=params.get("id");
    const entries=getEntries();
    const entry=entries.find(item=>item.id==entryId);
    if(!entry){
        entryContainer.innerHTML=`
            <div class="not-found">
                <h1>
                    Entry not found.
                </h1>
                <p>
                    Perhaps this page has already
                    disappeared into the archive.
                </p>
            </div>
        `;
    }
    else{
        const date=new Date(entry.date);
        const formattedEntryDate=date.toLocaleDateString("en-US",
                {
                    weekday:"long",
                    month:"long",
                    day:"numeric",
                    year:"numeric"
                }
            );
        entryContainer.innerHTML=`
            <article>
                <header class="single-entry-header">
                    <div class="single-entry-date">
                        ${formattedEntryDate}
                    </div>
                    <div class="single-entry-mood">
                        Mood—
                        ${escapeHTML(entry.mood)}
                    </div>
                    <h1 class="single-entry-title">
                        ${escapeHTML(entry.title)}
                    </h1>
                </header>
                <div class="single-entry-content">
                    ${escapeHTML(entry.content)}
                </div>
                <div class="entry-actions">
                    <button
                        class="entry-action"
                        onclick="editEntry(${entry.id})"
                    >
                        Edit
                    </button>
                    <button
                        class="entry-action delete-action"
                        onclick="deleteEntry(${entry.id})"
                    >
                        Delete
                    </button>
                </div>
            </article>
        `;
    }
}
function deleteEntry(id){
    const confirmDelete=confirm("Are you sure you want to delete this entry?");
    if(!confirmDelete){
        return;
    }
    let entries=getEntries();
    entries=entries.filter(entry=>entry.id!=id);
    saveEntries(entries);
    window.location.href="index.html";
}
function editEntry(id){
    window.location.href=`write.html?edit=${id}`;
}
const archiveList=document.getElementById("archiveList");
const archiveEmpty=document.getElementById("archiveEmpty");
const searchInput=document.getElementById("searchInput");
const filterButtons=document.querySelectorAll(".filter-btn");
let currentFilter="all";
const moodIcons={
    happy:":)",
    calm:">_<",
    sad:":(",
    angry:":/",
    excited:":D",
    neutral:"o"
};
function loadArchive(){
  if(!archiveList)return;
  const entries=JSON.parse(localStorage.getItem("journalEntries"))||[];
  const searchTerm=searchInput?searchInput.value.toLowerCase().trim():"";
  const filteredEntries=entries.filter(entry=>{
    const matchesSearch=
      entry.title.toLowerCase().includes(searchTerm)
      ||
      entry.content.toLowerCase().includes(searchTerm);

    const matchesMood=
      currentFilter==="all"||
      entry.mood===currentFilter;
    return matchesSearch&&matchesMood;
  });
  archiveList.innerHTML="";
  if (filteredEntries.length===0){
    archiveEmpty.style.display="block";
    return;
  }
  archiveEmpty.style.display="none";
  filteredEntries.forEach(entry=>{const card=document.createElement("a");
    card.className="archive-card";
    card.href=`entry.html?id=${entry.id}`;
    const date=new Date(entry.date);
    const formattedDate=date.toLocaleDateString("en-US",{
        year:"numeric",
        month:"long",
        day:"numeric"
      });
    const preview=entry.content.length>180?entry.content.substring(0,180)+"...":entry.content;
    card.innerHTML=`
      <div class="archive-card-top">
        <span class="archive-date">
          ${formattedDate}
        </span>
        <span class="archive-mood">
          ${moodIcons[entry.mood]||"○"}
        </span>
      </div>
      <div class="archive-title">
        ${escapeHTML(entry.title)}
      </div>
      <div class="archive-preview">
        ${escapeHTML(preview)}
      </div>
    `;
    archiveList.appendChild(card);
  });
}
if(searchInput){
  searchInput.addEventListener("input",loadArchive);
}
filterButtons.forEach(button=>{
  button.addEventListener("click",()=>{
    filterButtons.forEach(btn=>{
      btn.classList.remove("active-filter");
    });
    button.classList.add("active-filter");
    currentFilter=button.dataset.filter;
    loadArchive();
  });
});
loadArchive();
const calendarGrid=document.getElementById("calendarGrid");
const monthYear=document.getElementById("monthYear");
const prevMonthButton=document.getElementById("prevMonth");
const nextMonthButton=document.getElementById("nextMonth");
const selectedDateTitle=document.getElementById("selectedDateTitle");
const dayEntries=document.getElementById("dayEntries");
if(
    calendarGrid &&
    monthYear &&
    prevMonthButton &&
    nextMonthButton &&
    selectedDateTitle &&
    dayEntries
)
{
    const calendarToday=new Date();
    let displayedYear=calendarToday.getFullYear();
    let displayedMonth=calendarToday.getMonth();
    let selectedDate=new Date(
        calendarToday.getFullYear(),
        calendarToday.getMonth(),
        calendarToday.getDate()
    );
    const weekdays=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    function getDateKey(date){
        const year=date.getFullYear();
        const month=String(date.getMonth()+1).padStart(2,"0");
        const day=String(date.getDate()).padStart(2,"0");
        return `${year}-${month}-${day}`;
    }
    function getEntryDateKey(entry){
        const date=new Date(entry.date);
        if (Number.isNaN(date.getTime())){
            return "";
        }
        return getDateKey(date);
    }
    function renderCalendar(){
        const entries=getEntries();
        monthYear.textContent=new Date(
            displayedYear,
            displayedMonth,
            1)
            .toLocaleDateString("en-US",{
            month: "long",
            year: "numeric"
        });
        calendarGrid.innerHTML="";
        weekdays.forEach(weekday=>{
            const heading=document.createElement("div");
            heading.className="weekday";
            heading.textContent=weekday;
            calendarGrid.appendChild(heading);
        });
        const firstWeekday=new Date(
            displayedYear,
            displayedMonth,
            1)
            .getDay();
        const daysInMonth=new Date(
            displayedYear,
            displayedMonth+ 1,0)
            .getDate();
        for (let i=0;i<firstWeekday;i++){
            const blank=document.createElement("div");
            blank.className="calendar-day empty";
            blank.setAttribute("aria-hidden","true");
            calendarGrid.appendChild(blank);
        }
        for (let day=1;day<=daysInMonth;day++){
            const date=new Date(
                displayedYear,displayedMonth,day);
            const dateKey=getDateKey(date);
            const hasEntry=entries.some(
                entry=>getEntryDateKey(entry)===dateKey);
            const isToday=dateKey===getDateKey(calendarToday);
            const isSelected=dateKey===getDateKey(selectedDate);
            const dayButton=document.createElement("button");
            dayButton.type="button";
            dayButton.className="calendar-day";
            dayButton.textContent=day;
            dayButton.setAttribute("aria-label",
                date.toLocaleDateString("en-US",{
                    month: "long",
                    day: "numeric",
                    year: "numeric"
                }));
            if(hasEntry){
                dayButton.classList.add("has-entry");
                dayButton.title="Journal entries available";
            }
            if(isToday){
                dayButton.classList.add("today");
            }
            if(isSelected){
                dayButton.classList.add("selected");
                dayButton.setAttribute("aria-pressed","true");
            }
            else{
                dayButton.setAttribute("aria-pressed","false");
            }
            dayButton.addEventListener("click",()=>{
                selectedDate=date;
                renderCalendar();
                renderDayEntries();
            });
            calendarGrid.appendChild(dayButton);
        }
    }
    function renderDayEntries(){
        const entries=getEntries();
        const selectedKey=getDateKey(selectedDate);
        selectedDateTitle.textContent=selectedDate.toLocaleDateString("en-US",
            {
                weekday:"long",
                month:"long",
                day:"numeric",
                year:"numeric"
            });
        const matchingEntries=entries.filter(
            entry=>getEntryDateKey(entry)===selectedKey
        );
        dayEntries.innerHTML="";
        if(matchingEntries.length===0){
            const emptyMessage=document.createElement("p");
            emptyMessage.className="empty-day";
            emptyMessage.textContent=
                "No entries for this date. Perhaps you'd like to write one?";
            dayEntries.appendChild(emptyMessage);
            return;
        }
        matchingEntries.forEach(entry=>{
            const card=document.createElement("a");
            card.className="day-entry-card";
            card.href=`entry.html?id=${encodeURIComponent(entry.id)}`;
            const mood=document.createElement("span");
            mood.className="day-entry-mood";
            mood.textContent=`Mood—${entry.mood||"neutral"}`;
            const title=document.createElement("h3");
            title.textContent=entry.title||"Untitled entry";
            const preview=document.createElement("p");
            const content=entry.content||"";
            preview.textContent=content.length>160?content.substring(0,160)+"...":content;
            card.appendChild(mood);
            card.appendChild(title);
            card.appendChild(preview);
            dayEntries.appendChild(card);
        });
    }
    prevMonthButton.addEventListener("click",()=>{
        displayedMonth--;
        if(displayedMonth<0){
            displayedMonth=11;
            displayedYear--;
        }
        selectedDate=new Date(displayedYear,displayedMonth,1);
        renderCalendar();
        renderDayEntries();
    });
    nextMonthButton.addEventListener("click",()=>{
        displayedMonth++;
        if(displayedMonth>11){
            displayedMonth=0;
            displayedYear++;
        }
        selectedDate=new Date(displayedYear,displayedMonth,1);
        renderCalendar();
        renderDayEntries();
    });
    renderCalendar();
    renderDayEntries();
}
const moodChart=document.getElementById("moodChart");
const moodHistory=document.getElementById("moodHistory");
if(moodChart&&moodHistory){
    const totalEntriesElement=document.getElementById("totalEntries");
    const commonMoodElement=document.getElementById("commonMood");
    const moodCountElement=document.getElementById("moodCount");
    const knownMoods=[
        "happy",
        "calm",
        "sad",
        "angry",
        "excited",
        "neutral"
    ];
    function renderMoodHistory(){
        const entries=getEntries();
        const counts={};
        knownMoods.forEach(mood=>{
            counts[mood]=0;
        });
        entries.forEach(entry=>{
            const mood=knownMoods.includes(entry.mood)?entry.mood:"neutral";
            counts[mood]++;
        });
        if(totalEntriesElement){
            totalEntriesElement.textContent=entries.length;
        }
        const recordedMoods=Object.keys(counts).filter(
            mood=>counts[mood]>0
        );
        if(moodCountElement){
            moodCountElement.textContent=recordedMoods.length;
        }
        if(commonMoodElement){
            if(entries.length===0){
                commonMoodElement.textContent="—";
            }
            else{
                const highestCount=Math.max(...Object.values(counts));
                const mostCommon=knownMoods.filter(
                    mood=>counts[mood]===highestCount
                );
                commonMoodElement.textContent=
                    mostCommon.map(mood=>
                        mood.charAt(0).toUpperCase()+mood.slice(1))
                        .join(",");
            }
        }
        moodChart.innerHTML="";
        if(entries.length ===0){
            moodChart.innerHTML =
                '<p class="mood-empty">Your mood chart will appear after you save your first journal entry.</p>';
        }
        else{
            knownMoods.forEach(mood=>{
                const count=counts[mood];
                const percentage=entries.length?Math.round((count/entries.length)*100):0;
                const row=document.createElement("div");
                row.className="mood-bar-row";
                const label=document.createElement("span");
                label.textContent=mood.charAt(0).toUpperCase()+mood.slice(1);
                const track=document.createElement("div");
                track.className="mood-bar-track";
                const fill=document.createElement("div");
                fill.className="mood-bar-fill";
                fill.style.width=percentage+"%";
                fill.setAttribute("role","progressbar");
                fill.setAttribute("aria-valuemin","0");
                fill.setAttribute("aria-valuemax","100");
                fill.setAttribute("aria-valuenow",percentage);
                fill.setAttribute("aria-label",`${mood}:${percentage}%`);
                track.appendChild(fill);
                const percent=document.createElement("span");
                percent.className="mood-percentage";
                percent.textContent=percentage+"%";
                row.appendChild(label);
                row.appendChild(track);
                row.appendChild(percent);
                moodChart.appendChild(row);
            });
        }
        moodHistory.innerHTML="";
        if(entries.length===0) {
            const empty=document.createElement("p");
            empty.className="mood-empty";
            empty.textContent="No mood history yet. Write an entry and select a mood to begin.";
            moodHistory.appendChild(empty);
            return;
        }
        const sortedEntries=[...entries].sort(
            (a,b)=>new Date(b.date)-new Date(a.date)
        );
        sortedEntries.slice(0,10).forEach(entry=>{
            const item=document.createElement("div");
            item.className="mood-history-item";
            const details=document.createElement("div");
            const link=document.createElement("a");
            link.href=`entry.html?id=${encodeURIComponent(entry.id)}`;
            link.textContent=entry.title||"Untitled entry";
            const date=document.createElement("p");
            const parsedDate=new Date(entry.date);
            date.textContent=Number.isNaN(parsedDate.getTime())?"Date unavailable"
                :parsedDate.toLocaleDateString("en-US",{
                    month:"short",
                    day:"numeric",
                    year:"numeric"
                });
            const tag=document.createElement("span");
            tag.className="mood-tag";
            const mood=knownMoods.includes(entry.mood)?entry.mood:"neutral";
            tag.textContent=mood.charAt(0).toUpperCase()+mood.slice(1);
            details.appendChild(link);
            details.appendChild(date);
            item.appendChild(details);
            item.appendChild(tag);
            moodHistory.appendChild(item);
        });
    }
    renderMoodHistory();
}
const currentStreakElement=document.getElementById("currentStreak");
const longestStreakElement=document.getElementById("longestStreak");
const streakTotalEntriesElement=document.getElementById("streakTotalEntries");
const daysJournaledElement=document.getElementById("daysJournaled");
if(
    currentStreakElement &&
    longestStreakElement &&
    streakTotalEntriesElement &&
    daysJournaledElement
)
{
    function updateStreakDashboard(){
        const entries=getEntries();
        const journalDates=new Set();
        entries.forEach(entry=>{
            const date=new Date(entry.date);
            if(!Number.isNaN(date.getTime())){
                const year=date.getFullYear();
                const month=String(date.getMonth()+1).padStart(2,"0");
                const day=String(date.getDate()).padStart(2,"0");
                journalDates.add(`${year}-${month}-${day}`);
            }
        });
        const sortedDates=Array.from(journalDates)
            .sort()
            .map(dateString=>{
                const [year,month,day]=dateString.split("-").map(Number);
                return new Date(year,month-1,day);
            });
        let longestStreak=0;
        let runningStreak=0;
        let previousDate=null;
        sortedDates.forEach(date=>{
            if(previousDate===null){
                runningStreak=1;
            }
            else{
                const difference=Math.round(
                    (date.getTime()-previousDate.getTime())/(24*60*60*1000)
                );
                runningStreak=difference===1?runningStreak+1:1;
            }
            longestStreak=Math.max(longestStreak,runningStreak);
            previousDate=date;
        });
        const now=new Date();
        const today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
        const yesterday=new Date(today);
        yesterday.setDate(yesterday.getDate()-1);
        const dateKey=date=>{
            const year=date.getFullYear();
            const month=String(date.getMonth()+1).padStart(2,"0");
            const day=String(date.getDate()).padStart(2,"0");
            return `${year}-${month}-${day}`;
        };
        let currentStreak=0;
        const latestDate=sortedDates[sortedDates.length-1];
        if(
            latestDate &&
            (
                dateKey(latestDate)===dateKey(today)||
                dateKey(latestDate)===dateKey(yesterday)
            )
        )
        {
            currentStreak=1;
            let expectedDate=new Date(latestDate);
            for (let i=sortedDates.length-2;i>=0;i--){
                const previous=sortedDates[i];
                const dayBefore=new Date(expectedDate);
                dayBefore.setDate(dayBefore.getDate()-1);
                if(dateKey(previous)!==dateKey(dayBefore)){
                    break;
                }
                currentStreak++;
                expectedDate=previous;
            }
        }
        currentStreakElement.textContent=currentStreak;
        longestStreakElement.textContent=longestStreak;
        streakTotalEntriesElement.textContent=entries.length;
        daysJournaledElement.textContent=journalDates.size;
    }
    updateStreakDashboard();
}