const issuesContainer = document.getElementById("issuesContainer");
const loader = document.getElementById("loader");

const tabAll = document.getElementById("tabAll");
const tabOpen = document.getElementById("tabOpen");
const tabClosed = document.getElementById("tabClosed");

const searchInput = document.getElementById("searchInput");

const modal = document.getElementById("issueModal");
const modalTitle = document.getElementById("modalTitle");
const modalContent = document.getElementById("modalContent");

const totalIssueText = document.querySelector("h2.text-xl");

let allIssues = [];
let currentTab = "all";

function showLoader() {
  loader.classList.remove("hidden");
}

function hideLoader() {
  loader.classList.add("hidden");
}

function setActiveTab(tabName) {
  currentTab = tabName;

  tabAll.classList.remove("btn-primary");
  tabOpen.classList.remove("btn-primary");
  tabClosed.classList.remove("btn-primary");

  if (tabName === "all") tabAll.classList.add("btn-primary");
  if (tabName === "open") tabOpen.classList.add("btn-primary");
  if (tabName === "closed") tabClosed.classList.add("btn-primary");
}

async function loadAllIssues() {
  showLoader();

  try {
    const res = await fetch("https://phi-lab-server.vercel.app/api/v1/lab/issues");
    const data = await res.json();

    allIssues = data.data || data;
    renderIssues(allIssues);
    updateIssueCount(allIssues.length);
  } catch (error) {
    issuesContainer.innerHTML = `
      <div class="col-span-full text-center text-red-500">
        Failed to load issues
      </div>
    `;
    console.error(error);
  } finally {
    hideLoader();
  }
}
// Update Issue Count
function updateIssueCount(count) {
  totalIssueText.textContent = `${count} Issues`;
}
// Render Issue 
function renderIssues(issues) {
    issuesContainer.innerHTML = "";
  
    if (!issues || issues.length === 0) {
      issuesContainer.innerHTML = `
        <div class="col-span-full text-center text-gray-500 py-10">
          No issues found
        </div>
      `;
      return;
    }
  
    issues.forEach((issue) => {
      const card = document.createElement("div");
  
      const status = issue.status?.toLowerCase();
      const isOpen = status === "open";
  
      const borderColor = isOpen ? "border-t-[#10B981]" : "border-t-[#A855F7]";
      const statusIcon = isOpen
        ? "./assets/Open-Status.png"
        : "./assets/Closed- Status .png";
  
      const priority = issue.priority?.toLowerCase() || "low";
  
      let priorityClass = "";
      if (priority === "high") {
        priorityClass = "bg-red-100 text-red-500";
      } else if (priority === "medium") {
        priorityClass = "bg-yellow-100 text-yellow-600";
      } else {
        priorityClass = "bg-gray-200 text-gray-500";
      }
  
      const labels = Array.isArray(issue.label)
        ? issue.label
        : issue.label
        ? [issue.label]
        : [];
  
      const labelHTML = labels
        .map((label) => {
          const lowerLabel = label.toLowerCase();
  
          if (lowerLabel.includes("bug")) {
            return `<span class="px-3 py-1 rounded-full border border-red-300 text-red-500 text-sm font-medium bg-red-50">⛔ ${label}</span>`;
          }
  
          if (lowerLabel.includes("help")) {
            return `<span class="px-3 py-1 rounded-full border border-yellow-400 text-yellow-600 text-sm font-medium bg-yellow-50">◎ ${label}</span>`;
          }
  
          if (lowerLabel.includes("enhancement")) {
            return `<span class="px-3 py-1 rounded-full border border-green-300 text-green-600 text-sm font-medium bg-green-50">✧ ${label}</span>`;
          }
  
          return `<span class="px-3 py-1 rounded-full border border-gray-300 text-gray-600 text-sm font-medium bg-gray-50">${label}</span>`;
        })
        .join("");
  
      card.className = `bg-white rounded-xl shadow-sm border border-gray-200 border-t-4 ${borderColor} overflow-hidden cursor-pointer hover:shadow-md transition`;
  
      card.innerHTML = `
        <div class="p-6">
          <div class="flex items-center justify-between mb-5">
            <img src="${statusIcon}" alt="${issue.status}" class="w-8 h-8 object-contain">
  
            <span class="px-5 py-1 rounded-full text-sm font-semibold uppercase ${priorityClass}">
              ${issue.priority || "Low"}
            </span>
          </div>
  
          <h3 class="text-[20px] leading-[28px] font-bold text-slate-800 mb-3">
            ${issue.title || "No Title"}
          </h3>
  
          <p class="text-base text-slate-500 mb-5 line-clamp-2">
            ${issue.description || "No description available"}
          </p>
  
          <div class="flex flex-wrap gap-2">
            ${labelHTML}
          </div>
        </div>
  
        <div class="border-t border-gray-200 px-6 py-5 text-slate-500">
          <p class="text-[15px] mb-2">#${issue.id || "1"} by ${issue.author || "Unknown"}</p>
          <p class="text-[15px]">${formatDate(issue.createdAt)}</p>
        </div>
      `;
  
      card.addEventListener("click", () => loadSingleIssue(issue.id));
      issuesContainer.appendChild(card);
    });
  }
// Function Format Data
function formatDate(dateString) {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString();
}
// Filter Issues By Status
function filterIssuesByStatus(status) {
  if (status === "all") {
    renderIssues(allIssues);
    updateIssueCount(allIssues.length);
    return;
  }

  const filtered = allIssues.filter(
    (issue) => issue.status?.toLowerCase() === status
  );

  renderIssues(filtered);
  updateIssueCount(filtered.length);
}
// Load Single Issue
async function loadSingleIssue(id) {
    try {
      const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issue/${id}`);
      const data = await res.json();
      const issue = data.data || data;
  
      const isOpen = issue.status?.toLowerCase() === "open";
  
      const statusBadge = isOpen
        ? `<span class="px-4 py-1 rounded-full bg-emerald-500 text-white text-sm font-semibold">Opened</span>`
        : `<span class="px-4 py-1 rounded-full bg-violet-500 text-white text-sm font-semibold">Closed</span>`;
  
      const priority = issue.priority?.toLowerCase() || "low";
      let priorityClass = "";
  
      if (priority === "high") {
        priorityClass = "bg-red-500 text-white";
      } else if (priority === "medium") {
        priorityClass = "bg-yellow-400 text-white";
      } else {
        priorityClass = "bg-gray-300 text-gray-600";
      }
  
      const labels = Array.isArray(issue.label)
        ? issue.label
        : issue.label
        ? [issue.label]
        : [];
  
      const labelHTML = labels
        .map((label) => {
          const lowerLabel = label.toLowerCase();
  
          if (lowerLabel.includes("bug")) {
            return `<span class="px-3 py-1 rounded-full border border-red-300 text-red-500 text-sm font-medium bg-red-50">⛔ ${label}</span>`;
          }
  
          if (lowerLabel.includes("help")) {
            return `<span class="px-3 py-1 rounded-full border border-yellow-400 text-yellow-600 text-sm font-medium bg-yellow-50">◎ ${label}</span>`;
          }
  
          if (lowerLabel.includes("enhancement")) {
            return `<span class="px-3 py-1 rounded-full border border-green-300 text-green-600 text-sm font-medium bg-green-50">✧ ${label}</span>`;
          }
  
          return `<span class="px-3 py-1 rounded-full border border-gray-300 text-gray-600 text-sm font-medium bg-gray-50">${label}</span>`;
        })
        .join("");
  
      modalTitle.textContent = issue.title || "Issue Details";
  
      modalContent.innerHTML = `
        <div class="flex flex-wrap items-center gap-3 mb-5 text-slate-500">
          ${statusBadge}
          <span>•</span>
          <span>Opened by ${issue.author || "Unknown"}</span>
          <span>•</span>
          <span>${formatDate(issue.createdAt)}</span>
        </div>
  
        <div class="flex flex-wrap gap-2 mb-6">
          ${labelHTML}
        </div>
  
        <p class="text-[18px] leading-8 text-slate-500 mb-8">
          ${issue.description || "No description available"}
        </p>
  
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 rounded-xl p-5 mb-8">
          <div>
            <p class="text-slate-500 text-[18px] mb-2">Assignee:</p>
            <p class="text-slate-800 text-[18px] font-semibold">${issue.author || "Unknown"}</p>
          </div>
  
          <div>
            <p class="text-slate-500 text-[18px] mb-2">Priority:</p>
            <span class="inline-block px-4 py-1 rounded-full text-sm font-semibold uppercase ${priorityClass}">
              ${issue.priority || "Low"}
            </span>
          </div>
        </div>
      `;
  
      modal.showModal();
    } catch (error) {
      console.error(error);
    }
  }
// Search Issue
async function searchIssues() {
  const searchText = searchInput.value.trim();

  if (!searchText) {
    filterIssuesByStatus(currentTab);
    return;
  }

  showLoader();

  try {
    const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issues/search?q=${searchText}`);
    const data = await res.json();

    let searchedIssues = data.data || data;

    if (currentTab !== "all") {
      searchedIssues = searchedIssues.filter(
        (issue) => issue.status?.toLowerCase() === currentTab
      );
    }

    renderIssues(searchedIssues);
    updateIssueCount(searchedIssues.length);
  } catch (error) {
    console.error(error);
  } finally {
    hideLoader();
  }
}

tabAll.addEventListener("click", () => {
  setActiveTab("all");
  filterIssuesByStatus("all");
});

tabOpen.addEventListener("click", () => {
  setActiveTab("open");
  filterIssuesByStatus("open");
});

tabClosed.addEventListener("click", () => {
  setActiveTab("closed");
  filterIssuesByStatus("closed");
});

searchInput.addEventListener("keyup", function (e) {
  if (e.key === "Enter") {
    searchIssues();
  }
});

searchInput.addEventListener("input", function () {
  searchIssues();
});

loadAllIssues();