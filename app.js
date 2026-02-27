// SERVICE WORKER REGISTER
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
}

// INDEXED DB
let db;
const request = indexedDB.open("taskDB", 1);

request.onupgradeneeded = (event) => {
  db = event.target.result;
  db.createObjectStore("tasks", { keyPath: "id", autoIncrement: true });
};

request.onsuccess = (event) => {
  db = event.target.result;
  loadTasks();
};

// ADD TASK
document.getElementById("addBtn").addEventListener("click", () => {
  const input = document.getElementById("taskInput");
  const text = input.value;
  if (!text) return;

  const tx = db.transaction("tasks", "readwrite");
  const store = tx.objectStore("tasks");
  store.add({ text });

  tx.oncomplete = () => {
    input.value = "";
    loadTasks();
  };

  // Register background sync
  if ("serviceWorker" in navigator && "SyncManager" in window) {
    navigator.serviceWorker.ready.then((sw) => {
      sw.sync.register("sync-tasks");
    });
  }
});

// LOAD TASKS
function loadTasks() {
  const list = document.getElementById("taskList");
  list.innerHTML = "";

  const tx = db.transaction("tasks", "readonly");
  const store = tx.objectStore("tasks");
  const request = store.openCursor();

  request.onsuccess = (event) => {
    const cursor = event.target.result;
    if (cursor) {
      const li = document.createElement("li");
      li.textContent = cursor.value.text;
      list.appendChild(li);
      cursor.continue();
    }
  };
}

// PUSH NOTIFICATION (BASIC)
Notification.requestPermission().then((permission) => {
  if (permission === "granted") {
    new Notification("Welcome to Advanced Task PWA!");
  }
});
