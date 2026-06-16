// ============================================
// 数据层
// ============================================
var diaryEntries = [];
var planData = {};
var rewardsUnlocked = {};
var chatHistory = [];

function saveData() {
    localStorage.setItem("jianjia_diaries", JSON.stringify(diaryEntries));
    localStorage.setItem("jianjia_plan", JSON.stringify(planData));
    localStorage.setItem("jianjia_rewards", JSON.stringify(rewardsUnlocked));
    localStorage.setItem("jianjia_chat", JSON.stringify(chatHistory));
}

function loadData() {
    try {
        var d = localStorage.getItem("jianjia_diaries");
        if (d) diaryEntries = JSON.parse(d);
        var p = localStorage.getItem("jianjia_plan");
        if (p) planData = JSON.parse(p);
        var r = localStorage.getItem("jianjia_rewards");
        if (r) rewardsUnlocked = JSON.parse(r);
        var c = localStorage.getItem("jianjia_chat");
        if (c) chatHistory = JSON.parse(c);
    } catch (e) {}
}

// ============================================
// Toast
// ============================================
function showToast(msg, type, duration) {
    if (!type) type = "info";
    if (!duration) duration = 2500;
    var container = document.getElementById("toastContainer");
    var el = document.createElement("div");
    el.className = "toast " + type;
    el.textContent = msg;
    container.appendChild(el);
    void el.offsetWidth;
    el.classList.add("show");
    setTimeout(function () {
        el.classList.remove("show");
        setTimeout(function () { el.remove(); }, 300);
    }, duration);
}

// ============================================
// 标签切换
// ============================================
function switchTab(tab) {
    var tabs = document.querySelectorAll(".tab");
    var panels = document.querySelectorAll(".panel");
    tabs.forEach(function (t) { t.classList.remove("active"); });
    panels.forEach(function (p) { p.classList.remove("active"); });

    var tabMap = { diary: "日记", plan: "计划", mood: "心情", ai: "AI助手", stats: "统计" };
    tabs.forEach(function (t) {
        if (t.textContent.trim().indexOf(tabMap[tab]) >= 0) t.classList.add("active");
    });
    var panel = document.getElementById("panel" + tab.charAt(0).toUpperCase() + tab.slice(1));
    if (panel) panel.classList.add("active");
    renderAll();
}

// ============================================
// 渲染
// ============================================
function renderAll() {
    renderDiaries();
    renderMood();
    renderPlan();
    renderAi();
    updateStats();
}

// ============================================
// 日记
// ============================================
function renderDiaries() {
    var kw = document.getElementById("searchDiaryInput").value.trim().toLowerCase();
    var list = diaryEntries;
    if (kw) list = diaryEntries.filter(function (d) { return d.title.toLowerCase().includes(kw) || d.content.toLowerCase().includes(kw); });

    var container = document.getElementById("diaryList");
    var empty = document.getElementById("emptyDiary");
    if (list.length === 0) { container.innerHTML = ""; empty.style.display = "block"; return; }
    empty.style.display = "none";

    var html = "";
    list.forEach(function (d) {
        var date = new Date(d.date);
        var dateStr = date.toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric", weekday: "long" });
        html += "<div class=\"diary-card\">";
        html += "  <div class=\"diary-date\">" + dateStr + "</div>";
        html += "  <div class=\"diary-title\">" + d.title + "</div>";
        html += "  <div class=\"diary-content\">" + d.content.replace(/\n/g, "<br>") + "</div>";
        html += "  <div class=\"diary-mood\">心情：" + getMoodEmoji(d.mood) + " " + d.mood + "</div>";
        html += "  <div style=\"margin-top:8px; display:flex; gap:6px;\">";
        html += "    <button class=\"btn btn-warning btn-sm\" onclick=\"openEditDiaryModal(\'" + d.id + "\')\">编辑</button>";
        html += "    <button class=\"btn btn-danger btn-sm\" onclick=\"deleteDiary(\'" + d.id + "\')\">删除</button>";
        html += "  </div></div>";
    });
    container.innerHTML = html;
}

function getMoodEmoji(mood) {
    var map = { "开心": "\ud83d\ude0a", "难过": "\ud83d\ude22", "无聊": "\ud83d\ude10", "期待": "\ud83c\udf1f", "生气": "\ud83d\ude20", "惊喜": "\ud83c\udf89", "平静": "\ud83d\ude0c", "焦虑": "\ud83d\ude30", "其他": "\ud83e\udd14" };
    return map[mood] || "\ud83e\udd14";
}

// ============================================
// 心情
// ============================================
function renderMood() {
    var tbody = document.getElementById("moodTableBody");
    var empty = document.getElementById("emptyMood");
    if (diaryEntries.length === 0) { tbody.innerHTML = ""; empty.style.display = "block"; return; }
    empty.style.display = "none";
    var html = "";
    diaryEntries.forEach(function (d) {
        var date = new Date(d.date);
        var dateStr = date.toLocaleDateString("zh-CN");
        var moodClass = d.mood === "开心" ? "tag-green" : d.mood === "难过" ? "tag-red" : d.mood === "无聊" ? "tag-yellow" : "tag-purple";
        html += "<tr><td>" + dateStr + "</td><td>" + d.title + "</td><td><span class=\"tag " + moodClass + "\">" + getMoodEmoji(d.mood) + " " + d.mood + "</span></td><td>" + (d.activity || "\u2014") + "</td></tr>";
    });
    tbody.innerHTML = html;
}

// ============================================
// AI 聊天恢复 + 统计
// ============================================
function renderAi() {
    var container = document.getElementById("aiChatLog");
    if (!container) return;
    if (container.children.length > 0) return;

    if (chatHistory.length > 0) {
        var empty = document.getElementById("emptyAi");
        if (empty) empty.style.display = "none";
        chatHistory.forEach(function(msg) {
            var div = document.createElement("div");
            div.style.cssText = "margin-bottom:12px; padding:14px 16px; border-radius:12px; font-size:14px; line-height:1.7; animation: slideUp 0.3s ease;";
            if (msg.type === "user") {
                div.style.cssText += "background:rgba(233,30,99,0.06); border:1px solid rgba(233,30,99,0.1); text-align:right; color:#555;";
                div.innerHTML = "\ud83d\ude4b " + msg.content;
            } else {
                div.style.cssText += "background:rgba(156,39,176,0.05); border:1px solid rgba(156,39,176,0.1); color:#444;";
                div.innerHTML = "\ud83e\udd16 " + msg.content.replace(/\n/g, "<br>");
            }
            container.appendChild(div);
        });
        container.scrollTop = container.scrollHeight;
        return;
    }

    var empty = document.getElementById("emptyAi");
    if (empty) empty.style.display = "block";
}

function updateStats() {
    document.getElementById("totalDiaries").textContent = diaryEntries.length;
    var happyCount = diaryEntries.filter(function (d) { return d.mood === "开心"; }).length;
    var happyRate = diaryEntries.length > 0 ? Math.round(happyCount / diaryEntries.length * 100) : 0;
    document.getElementById("happyRate").textContent = happyRate + "%";
    var latest = diaryEntries.length > 0 ? diaryEntries[diaryEntries.length - 1] : null;
    document.getElementById("latestDate").textContent = latest ? new Date(latest.date).toLocaleDateString("zh-CN") : "\u2014";
    var moods = {};
    diaryEntries.forEach(function (d) { if (!moods[d.mood]) moods[d.mood] = 0; moods[d.mood]++; });
    var most = Object.keys(moods).reduce(function (a, b) { return moods[a] > moods[b] ? a : b; }, "\u2014");
    document.getElementById("mostMood").textContent = most;
    document.getElementById("statTotalDiaries").textContent = diaryEntries.length;
    document.getElementById("statHappyRate").textContent = happyRate + "%";
    document.getElementById("statLatestDate").textContent = latest ? new Date(latest.date).toLocaleDateString("zh-CN") : "\u2014";
    document.getElementById("statMostMood").textContent = most;
}

// ============================================
// 日记增删改
// ============================================
var editingDiaryId = null;

function openAddDiaryModal() {
    editingDiaryId = null;
    document.getElementById("diaryModalTitle").textContent = "写日记";
    document.getElementById("diaryModalDate").value = new Date().toISOString().split("T")[0];
    document.getElementById("diaryModalTitleInput").value = "";
    document.getElementById("diaryModalContent").value = "";
    document.getElementById("diaryModalMood").value = "开心";
    document.getElementById("diaryModalActivity").value = "";
    document.getElementById("diaryModal").classList.add("show");
    setTimeout(function () { document.getElementById("diaryModalTitleInput").focus(); }, 100);
}

function openEditDiaryModal(id) {
    var d = diaryEntries.find(function (e) { return e.id === id; });
    if (!d) return;
    editingDiaryId = id;
    document.getElementById("diaryModalTitle").textContent = "编辑日记";
    document.getElementById("diaryModalDate").value = d.date.split("T")[0];
    document.getElementById("diaryModalTitleInput").value = d.title;
    document.getElementById("diaryModalContent").value = d.content;
    document.getElementById("diaryModalMood").value = d.mood;
    document.getElementById("diaryModalActivity").value = d.activity || "";
    document.getElementById("diaryModal").classList.add("show");
}

function confirmDiaryModal() {
    var date = document.getElementById("diaryModalDate").value;
    var title = document.getElementById("diaryModalTitleInput").value.trim();
    var content = document.getElementById("diaryModalContent").value.trim();
    var mood = document.getElementById("diaryModalMood").value;
    var activity = document.getElementById("diaryModalActivity").value.trim();
    if (!title || !content) { showToast("请填写标题和内容", "error"); return; }

    if (editingDiaryId === null) {
        var id = "d_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6);
        diaryEntries.push({ id: id, date: date, title: title, content: content, mood: mood, activity: activity });
        showToast("日记已保存！", "success");
    } else {
        var d = diaryEntries.find(function (e) { return e.id === editingDiaryId; });
        if (d) { d.date = date; d.title = title; d.content = content; d.mood = mood; d.activity = activity; showToast("日记已更新！", "success"); }
    }
    saveData();
    closeModal("diaryModal");
    renderAll();
}

function deleteDiary(id) {
    var d = diaryEntries.find(function (e) { return e.id === id; });
    if (!d) return;
    if (!confirm("确定删除这篇日记\u300c" + d.title + "\u300d吗？")) return;
    diaryEntries = diaryEntries.filter(function (e) { return e.id !== id; });
    saveData();
    renderAll();
    showToast("日记已删除", "error");
}

// ============================================
// 周计划
// ============================================
var currentWeekOffset = 0;

function getWeekId(date) {
    var d = new Date(date);
    d.setHours(0,0,0,0);
    var day = d.getDay();
    if (day === 0) day = 7;
    d.setDate(d.getDate() - (day - 1));
    var year = d.getFullYear();
    var jan1 = new Date(year, 0, 1);
    var jan1Day = jan1.getDay();
    if (jan1Day === 0) jan1Day = 7;
    var refMonday = new Date(jan1);
    refMonday.setDate(refMonday.getDate() - (jan1Day - 1));
    var days = Math.floor((d - refMonday) / 86400000);
    var week = Math.floor(days / 7) + 1;
    return year + "-W" + (week < 10 ? "0" : "") + week;
}

function getWeekDates(weekId) {
    var parts = weekId.split("-W");
    var year = parseInt(parts[0]);
    var week = parseInt(parts[1]);
    var jan1 = new Date(year, 0, 1);
    var jan1Day = jan1.getDay();
    if (jan1Day === 0) jan1Day = 7;
    var refMonday = new Date(jan1);
    refMonday.setDate(refMonday.getDate() - (jan1Day - 1));
    var d = new Date(refMonday);
    d.setDate(d.getDate() + (week - 1) * 7);
    var days = [];
    var dayNames = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
    for (var i = 0; i < 7; i++) {
        var dd = new Date(d);
        dd.setDate(d.getDate() + i);
        days.push({ date: dd, dayName: dayNames[i], dateStr: dd.toLocaleDateString("zh-CN", { month: "2-digit", day: "2-digit" }) });
    }
    return days;
}

function getCurrentWeekId() {
    var d = new Date();
    d.setDate(d.getDate() + currentWeekOffset * 7);
    return getWeekId(d);
}

function initWeekPlan(weekId) {
    if (!planData[weekId]) {
        planData[weekId] = { "周一": [], "周二": [], "周三": [], "周四": [], "周五": [], "周六": [], "周日": [] };
    }
    if (rewardsUnlocked[weekId] === undefined) rewardsUnlocked[weekId] = false;
}

function renderPlan() {
    var weekId = getCurrentWeekId();
    initWeekPlan(weekId);
    var week = planData[weekId];
    var days = getWeekDates(weekId);

    var label = document.getElementById("weekLabel");
    var firstDay = days[0].date;
    var lastDay = days[6].date;
    label.textContent = firstDay.toLocaleDateString("zh-CN", { month: "2-digit", day: "numeric" }) + " - " + lastDay.toLocaleDateString("zh-CN", { month: "2-digit", day: "numeric" });

    var total = 0, done = 0;
    var dayNames = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
    dayNames.forEach(function (dn) {
        (week[dn] || []).forEach(function (t) {
            total++;
            if (t.done) done++;
        });
    });
    var rate = total > 0 ? Math.round(done / total * 100) : 0;
    document.getElementById("progressFill").style.width = rate + "%";
    document.getElementById("progressPercent").textContent = rate + "%";
    document.getElementById("progressCount").textContent = done + "/" + total;

    var rewardBadge = document.getElementById("rewardBadge");
    var isRewarded = rewardsUnlocked[weekId];
    if (rate >= 75) {
        if (!isRewarded && total > 0) {
            rewardsUnlocked[weekId] = true;
            saveData();
            showRewardModal(weekId);
        }
        rewardBadge.className = "reward-badge unlocked";
        rewardBadge.innerHTML = "\ud83c\udf81 奖励已解锁";
    } else {
        rewardBadge.className = "reward-badge locked";
        rewardBadge.innerHTML = "\ud83d\udd12 " + rate + "% 完成 (75%解锁奖励)";
    }

    var tbody = document.getElementById("planTableBody");
    var html = "";
    dayNames.forEach(function (dn) {
        var dayInfo = days[dayNames.indexOf(dn)];
        html += "<td>";
        html += "<div style=\"font-size:11px; color:#888; margin-bottom:6px; text-align:center;\">" + dayInfo.dayName + "<br>" + dayInfo.dateStr + "</div>";
        (week[dn] || []).forEach(function (task, idx) {
            var checked = task.done ? "checked" : "";
            var doneClass = task.done ? "done" : "";
            var timeStr = task.time ? "<span class=\"task-time\">" + task.time + "</span>" : "";
            html += "<div class=\"task-item " + doneClass + "\">";
            html += "  <span class=\"task-check " + checked + "\" onclick=\"toggleTask(\'" + weekId + "\',\'" + dn + "\'," + idx + ")\">" + (task.done ? "\u2713" : "") + "</span>";
            html += "  <span style=\"flex:1;\">" + task.text + "</span>";
            html += timeStr;
            html += "  <span class=\"task-del\" onclick=\"deleteTask(\'" + weekId + "\',\'" + dn + "\'," + idx + ")\">\u2715</span>";
            html += "</div>";
        });
        html += "<button class=\"add-task-btn\" onclick=\"addTask(\'" + weekId + "\',\'" + dn + "\')\">+ 添加</button>";
        html += "</td>";
    });
    tbody.innerHTML = "<tr>" + html + "</tr>";

    saveData();
}

function getTaskDate(weekId, dayName) {
    var days = getWeekDates(weekId);
    var dayNames = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
    var idx = dayNames.indexOf(dayName);
    if (idx >= 0) {
        var dd = days[idx].date;
        return dd.getFullYear() + "-" + String(dd.getMonth()+1).padStart(2,"0") + "-" + String(dd.getDate()).padStart(2,"0");
    }
    return "";
}

function addTask(weekId, dayName) {
    var text = prompt("输入任务内容：");
    if (!text || !text.trim()) return;
    var taskDate = getTaskDate(weekId, dayName);
    var task = { text: text.trim(), done: false, time: null, date: taskDate };
    if (!planData[weekId]) initWeekPlan(weekId);
    planData[weekId][dayName].push(task);
    renderPlan();
    showToast("已添加任务", "success");
}

function toggleTask(weekId, dayName, idx) {
    var task = planData[weekId][dayName][idx];
    if (isTaskExpired(task)) {
        showToast("这个任务已经过期了，无法补做哦 ~", "error");
        return;
    }
    task.done = !task.done;
    if (task.done && !task.time) {
        var now = new Date();
        task.time = now.getFullYear() + "-" + String(now.getMonth()+1).padStart(2,"0") + "-" + String(now.getDate()).padStart(2,"0") + " " + String(now.getHours()).padStart(2,"0") + ":" + String(now.getMinutes()).padStart(2,"0");
    }
    renderPlan();
}

function isTaskExpired(task) {
    if (task.done) return false;
    if (!task.date) return false;
    var today = new Date();
    today.setHours(0,0,0,0);
    var taskDate = new Date(task.date);
    taskDate.setHours(0,0,0,0);
    return taskDate < today;
}

function deleteTask(weekId, dayName, idx) {
    planData[weekId][dayName].splice(idx, 1);
    renderPlan();
}

function prevWeek() { currentWeekOffset--; renderPlan(); }
function nextWeek() { currentWeekOffset++; renderPlan(); }
function resetToThisWeek() { currentWeekOffset = 0; renderPlan(); }

// ============================================
// 奖励弹窗 - AI 生成
// ============================================
function showRewardModal(weekId) {
    var d = getWeekDates(weekId);
    var weekLabel = d[0].date.toLocaleDateString("zh-CN", { month: "2-digit", day: "numeric" }) + " - " + d[6].date.toLocaleDateString("zh-CN", { month: "2-digit", day: "numeric" });
    document.getElementById("rewardWeekLabel").textContent = weekLabel;

    document.getElementById("rewardIcon").textContent = "\u23f3";
    document.getElementById("rewardTitle").textContent = "\ud83c\udf8a AI 正在思考奖励...";
    document.getElementById("rewardDesc").textContent = "正在根据你的日记和周计划生成个性化奖励...";
    document.getElementById("rewardModal").classList.add("show");

    var apiKey = getApiKey();
    if (!apiKey) {
        document.getElementById("rewardIcon").textContent = "\u26a0\ufe0f";
        document.getElementById("rewardTitle").textContent = "\ud83c\udf8a 恭喜！但需要配置 AI";
        document.getElementById("rewardDesc").textContent = "请在 AI 助手页面先配置 DeepSeek API Key，AI 就能根据你的日记和周计划生成个性化奖励啦！";
        return;
    }

    var context = buildContext();
    var messages = [
        { role: "system", content: "你是蒹葭的贴心生活助手。请根据提供的日记和计划数据，为蒹葭推荐一个具体、有创意、温暖的奖励建议。奖励要结合她这周的完成情况、心情变化来推荐。用温暖鼓励的语气，200字以内。" },
        { role: "user", content: context + "\n\n请根据这些数据，给蒹葭推荐一个这周的奖励，要具体、温暖、个性化。" }
    ];

    fetch(DEEPSEEK_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + apiKey },
        body: JSON.stringify({ model: "deepseek-chat", messages: messages, temperature: 0.8, max_tokens: 500 })
    })
    .then(function(response) {
        if (!response.ok) throw new Error("请求失败 (" + response.status + ")");
        return response.json();
    })
    .then(function(data) {
        var reply = data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : "抱歉，我没有想到合适的奖励。";
        document.getElementById("rewardIcon").textContent = "\ud83c\udf89";
        document.getElementById("rewardTitle").textContent = "\ud83c\udf8a AI 为你定制的奖励";
        document.getElementById("rewardDesc").textContent = reply;
    })
    .catch(function(err) {
        document.getElementById("rewardIcon").textContent = "\ud83d\ude05";
        document.getElementById("rewardTitle").textContent = "\ud83c\udf8a AI 生成失败";
        document.getElementById("rewardDesc").textContent = "AI 暂时无法生成奖励：" + err.message + "。但恭喜你完成了本周计划！给自己一个拥抱吧 \ud83e\udd17";
    });
}

function closeRewardModal() {
    document.getElementById("rewardModal").classList.remove("show");
}

// ============================================
// 模拟数据
// ============================================
function loadMockData() {
    var mockDiaries = [
        { title: "暑假第一天", content: "今天暑假正式开始啦！好开心！计划要好好利用这个假期，看书、学习、出去玩！", mood: "开心", activity: "规划暑假计划" },
        { title: "去图书馆", content: "今天去了市图书馆，借了三本书。图书馆的冷气好足，坐了一下午看了不少内容。", mood: "开心", activity: "图书馆看书" },
        { title: "下雨天", content: "外面下大雨，不能出门。在家看了部电影，吃了妈妈做的红烧肉，也挺好的。", mood: "平静", activity: "在家看电影" },
        { title: "学做蛋糕", content: "尝试自己做蛋糕！虽然烤得有点焦，但是味道还不错，妈妈夸我有天赋哈哈。", mood: "惊喜", activity: "烘焙" },
        { title: "和好朋友出去玩", content: "和小美一起去游乐园，玩了过山车和旋转木马，太快乐了！拍了超多照片。", mood: "开心", activity: "游乐园" },
        { title: "无聊的下午", content: "今天没什么事做，有点无聊。翻了翻手机，看了会儿漫画。", mood: "无聊", activity: "看漫画" },
        { title: "作业时间", content: "暑假作业还是要写的...写了两个小时的数学题，头都大了。还有好多没写，唉。", mood: "难过", activity: "写暑假作业" },
        { title: "期待开学", content: "有点期待开学了，想见同学们。不知道新学期会有什么有趣的事情呢？", mood: "期待", activity: "和同学聊天" },
    ];
    var baseDate = new Date("2026-07-01");
    var addedD = 0;
    mockDiaries.forEach(function (m, idx) {
        var date = new Date(baseDate);
        date.setDate(date.getDate() + idx);
        var id = "d_" + Date.now() + "_" + Math.random().toString(36).substr(2, 6);
        diaryEntries.push({ id: id, date: date.toISOString().split("T")[0], title: m.title, content: m.content, mood: m.mood, activity: m.activity });
        addedD++;
    });

    var weekId = getCurrentWeekId();
    initWeekPlan(weekId);
    var mockTasks = {
        "周一": ["早起 7:00", "晨读 30分钟", "完成数学作业"],
        "周二": ["英语听力练习", "跑步 30分钟"],
        "周三": ["阅读课外书", "练字 20分钟"],
        "周四": ["完成语文作业", "整理房间"],
        "周五": ["预习新学期内容", "和朋友视频聊天"],
        "周六": ["户外活动", "看一部电影"],
        "周日": ["写周记", "准备下周计划", "早睡"]
    };
    var dayNames = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
    dayNames.forEach(function (dn) {
        (mockTasks[dn] || []).forEach(function (t) {
            var mockDate = getTaskDate(weekId, dn);
            planData[weekId][dn].push({ text: t, done: false, time: null, date: mockDate });
        });
    });

    saveData();
    renderAll();
    showToast("已添加 " + addedD + " 篇日记和本周计划", "info");
}

// ============================================
// 弹窗
// ============================================
function closeModal(id) {
    document.getElementById(id).classList.remove("show");
}

document.querySelectorAll(".modal-overlay").forEach(function (m) {
    m.addEventListener("click", function (e) {
        if (e.target === m) m.classList.remove("show");
    });
});

document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        document.querySelectorAll(".modal-overlay.show").forEach(function (m) { m.classList.remove("show"); });
    }
});

// ============================================
// AI 助手 - DeepSeek API
// ============================================
var DEEPSEEK_API_URL = "https://api.deepseek.com/v1/chat/completions";

function getApiKey() {
    return localStorage.getItem("deepseek_api_key") || "";
}

function saveApiKey() {
    var key = document.getElementById("apiKeyInput").value.trim();
    if (!key) { showToast("请输入 API Key", "error"); return; }
    localStorage.setItem("deepseek_api_key", key);
    showToast("API Key 已保存", "success");
    document.getElementById("apiKeyInput").value = "";
}

function clearApiKey() {
    localStorage.removeItem("deepseek_api_key");
    document.getElementById("apiKeyInput").value = "";
    showToast("已清除 API Key", "info");
}

function buildContext() {
    var lines = [];
    lines.push("这是蒹葭的日记和周计划数据，请根据这些信息回答问题。");
    lines.push("");
    lines.push("--- 日记 ---");
    if (diaryEntries.length === 0) {
        lines.push("（暂无日记）");
    } else {
        var recent = diaryEntries.slice(-10);
        recent.forEach(function(d) {
            lines.push("[" + d.date + "] " + d.title + " | 心情: " + d.mood + " | 活动: " + (d.activity || "无") + " | 内容: " + d.content.substring(0, 100));
        });
    }
    lines.push("");
    lines.push("--- 本周计划 ---");
    var weekId = getCurrentWeekId();
    var week = planData[weekId];
    if (week) {
        var total = 0, done = 0;
        var dayNames = ["周一","周二","周三","周四","周五","周六","周日"];
        dayNames.forEach(function(dn) {
            (week[dn] || []).forEach(function(t) {
                total++;
                if (t.done) done++;
                lines.push(dn + ": " + t.text + (t.done ? " \u2705" : " \u2b1c") + (t.time ? " (完成于 " + t.time + ")" : ""));
            });
        });
        var rate = total > 0 ? Math.round(done / total * 100) : 0;
        lines.push("完成率: " + rate + "% (" + done + "/" + total + ")");
    } else {
        lines.push("（暂无计划）");
    }
    lines.push("");
    lines.push("请用温暖、鼓励的语气回答，像一个关心蒹葭的朋友一样。如果是推荐奖励，请给出具体、有创意、适合蒹葭的建议。");
    return lines.join("\n");
}

function quickAsk(question) {
    document.getElementById("aiQuestion").value = question;
    askAI();
}

function askAI() {
    var question = document.getElementById("aiQuestion").value.trim();
    if (!question) { showToast("请输入问题", "error"); return; }

    var apiKey = getApiKey();
    if (!apiKey) { showToast("请先在 AI 助手页面配置 DeepSeek API Key", "error"); return; }

    addChatMessage("user", question);
    document.getElementById("aiQuestion").value = "";

    var btn = document.getElementById("aiAskBtn");
    var btnText = document.getElementById("aiBtnText");
    var spinner = document.getElementById("aiBtnSpinner");
    btnText.textContent = "思考中...";
    spinner.style.display = "inline";
    btn.disabled = true;

    var context = buildContext();
    var messages = [
        { role: "system", content: "你是蒹葭的生活助手，温柔体贴，了解蒹葭的日常。你根据提供的日记和计划数据回答问题。" },
        { role: "user", content: context + "\n\n我的问题是：" + question }
    ];

    fetch(DEEPSEEK_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + apiKey },
        body: JSON.stringify({ model: "deepseek-chat", messages: messages, temperature: 0.8, max_tokens: 1000 })
    })
    .then(function(response) {
        if (!response.ok) {
            if (response.status === 401) throw new Error("API Key 无效，请检查");
            if (response.status === 429) throw new Error("请求太频繁，请稍后再试");
            throw new Error("请求失败 (" + response.status + ")");
        }
        return response.json();
    })
    .then(function(data) {
        var reply = data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : "抱歉，我没有理解。";
        addChatMessage("ai", reply);
    })
    .catch(function(err) {
        showToast("AI 回复失败: " + err.message, "error");
        addChatMessage("ai", "\ud83d\ude05 出错了：" + err.message);
    })
    .finally(function() {
        btnText.textContent = "发送";
        spinner.style.display = "none";
        btn.disabled = false;
    });
}

function addChatMessage(type, content) {
    chatHistory.push({ type: type, content: content });
    saveData();

    var container = document.getElementById("aiChatLog");
    var empty = document.getElementById("emptyAi");
    if (empty) empty.style.display = "none";

    var div = document.createElement("div");
    div.style.cssText = "margin-bottom:12px; padding:14px 16px; border-radius:12px; font-size:14px; line-height:1.7; animation: slideUp 0.3s ease;";

    if (type === "user") {
        div.style.cssText += "background:rgba(233,30,99,0.06); border:1px solid rgba(233,30,99,0.1); text-align:right; color:#555;";
        div.innerHTML = "\ud83d\ude4b " + content;
    } else {
        div.style.cssText += "background:rgba(156,39,176,0.05); border:1px solid rgba(156,39,176,0.1); color:#444;";
        div.innerHTML = "\ud83e\udd16 " + content.replace(/\n/g, "<br>");
    }

    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

// ============================================
// 启动
// ============================================
loadData();
renderAll();

