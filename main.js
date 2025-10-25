let day = document.getElementById("Day");
let planned = document.getElementById("planned");
let important = document.getElementById("important");
let all_task = document.getElementById("all_task");

day.addEventListener("click", function () {
  window.location.href = "index.html";
});

planned.addEventListener("click", function () {
  window.location.href = "planned.html";
});

important.addEventListener("click", function () {
  window.location.href = "important.html";
});

all_task.addEventListener("click", function () {
  window.location.href = "all-task.html";
});

// Add task screen

var tags = [];
var selectedPriority = "medium";

var priorityButtons = document.querySelectorAll(".priority-btn");
for (var i = 0; i < priorityButtons.length; i++) {
  priorityButtons[i].addEventListener("click", function () {
    var allButtons = document.querySelectorAll(".priority-btn");
    for (var j = 0; j < allButtons.length; j++) {
      allButtons[j].classList.remove("active", "low", "medium", "high");
    }
    this.classList.add("active", this.getAttribute("data-priority"));
    selectedPriority = this.getAttribute("data-priority");
  });
}

document.getElementById("tagInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    var tagValue = this.value.trim();
    if (tagValue && tags.length < 6) {
      tags.push(tagValue);
      renderTags();
      this.value = "";
    }
  }
});

function renderTags() {
  var container = document.getElementById("tagsContainer");
  var html = "";
  for (var i = 0; i < tags.length; i++) {
    html +=
      '<div class="tag">' +
      tags[i] +
      '<button class="tag-remove" onclick="removeTag(' +
      i +
      ')">' +
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
      '<path d="M18 6L6 18M6 6l12 12"></path>' +
      "</svg>" +
      "</button>" +
      "</div>";
  }
  container.innerHTML = html;

  var tagInput = document.getElementById("tagInput");
  tagInput.disabled = tags.length >= 6;
}

function removeTag(index) {
  tags.splice(index, 1);
  renderTags();
}

function addTask() {
  var task = {
    id: 'task_' + Date.now(),
    title: document.getElementById("title").value,
    description: document.getElementById("description").value,
    dueDate: document.getElementById("dueDate").value,
    priority: selectedPriority,
    tags: tags,
    status: document.getElementById("status").value,
    isImportant: false,
    completed: false
  };
  
  // Save to localStorage for all pages
  let allTasks = JSON.parse(localStorage.getItem('allTasks') || '[]');
  allTasks.push(task);
  localStorage.setItem('allTasks', JSON.stringify(allTasks));
  
  // Add to current page's tasks array based on current page
  let currentPage = window.location.pathname.split('/').pop() || 'index.html';
  
  if (currentPage === 'index.html' || currentPage === '') {
    // Add to day tasks
    if (typeof day_tasks !== 'undefined') {
      day_tasks.push(task);
      if (typeof renderDayTasks === 'function') {
        renderDayTasks();
      }
    }
  } else if (currentPage === 'planned.html') {
    // Add to planned tasks based on priority or date
    if (typeof tasks_today !== 'undefined') {
      tasks_today.push(task);
      // Update counts
      if (typeof updatePlannedCounts === 'function') {
        updatePlannedCounts();
      }
    }
  } else if (currentPage === 'all-task.html') {
    // Add to work or personal based on priority
    if (task.priority === 'high' && typeof tasks_work !== 'undefined') {
      tasks_work.push(task);
    } else if (typeof tasks_personal !== 'undefined') {
      tasks_personal.push(task);
    }
    // Update counts
    if (typeof updateTaskCounts === 'function') {
      updateTaskCounts();
    }
  } else if (currentPage === 'important.html') {
    // Add to important tasks
    task.isImportant = true;
    let importantTasks = JSON.parse(localStorage.getItem('importantTasks') || '[]');
    importantTasks.push(task);
    localStorage.setItem('importantTasks', JSON.stringify(importantTasks));
    // Update counts
    if (typeof updateImportantTaskCount === 'function') {
      updateImportantTaskCount();
    }
  }
  
  console.log("Task added:", task);
  resetForm();
  closeDialog();
  
  // Trigger custom event to update other pages
  window.dispatchEvent(new CustomEvent('taskAdded', { detail: task }));
}

function resetForm() {
  document.getElementById("title").value = "";
  document.getElementById("description").value = "";
  document.getElementById("dueDate").value = "";
  document.getElementById("status").value = "To Do";
  tags = [];
  renderTags();

  var allButtons = document.querySelectorAll(".priority-btn");
  for (var i = 0; i < allButtons.length; i++) {
    allButtons[i].classList.remove("active", "low", "medium", "high");
  }
  var mediumBtn = document.querySelector('[data-priority="medium"]');
  mediumBtn.classList.add("active", "medium");
  selectedPriority = "medium";
}

function cancelTask() {
  resetForm();
}

function closeDialog() {
  document.querySelector('.dialog').style.display = 'none';
}

const select = document.getElementById("status");
select.addEventListener("change", function () {
  select.className = "";
  select.classList.add(this.value);
});

select.classList.add(select.value);
