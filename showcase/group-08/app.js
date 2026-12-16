const LS_KEY = "food_picker_data";

const LS = {
    save: function(d) {
        try { localStorage.setItem(LS_KEY, JSON.stringify(d)); } catch(e) {}
    },
    load: function() {
        try {
            var raw = localStorage.getItem(LS_KEY);
            if (raw) return JSON.parse(raw);
        } catch(e) {}
        return null;
    }
};

/* Food emoji map */
var FOOD_EMOJIS = {
    "6297": "\ud83c\udf5c",
    "6d99": "\ud83c\udf5a",
    "7200690063006500": "\ud83c\udf5a",
    "0553505b": "\ud83e\udd5f",
    "7a99": "\ud83e\udd5f",
    "296e8c54": "\ud83e\udd5f",
    "646c": "\ud83e\udd63",
    "496c2158": "\ud83c\udf54",
    "ab622884": "\ud83c\udf55",
    "219e": "\ud83c\udf57",
    "8980": "\ud83e\udd69",
    "7c9c": "\ud83d\udc1f",
    "7e86": "\ud83e\udd90",
    "996cc962": "\ud83e\udd57",
    "7659": "\ud83e\udd5b",
    "7c99": "\ud83f\uded3",
    "897c": "\ud83c\udf5c",
    "8c70": "\ud83c\udf72",
    "6b700595": "\ud83c\udf72",
    "c951": "\ud83e\udd57",
    "9270": "\ud83c\udf73",
    "e470": "\ud83c\udf62",
    "324e": "\ud83c\udf62",
    "a57c": "\ud83e\udd63",
    "cb86": "\ud83c\udf73",
    "a080": "\ud83c\udf2d",
    "af85": "\ud83c\udf5f"
};

function getFoodEmoji(name) {
    for (var k in FOOD_EMOJIS) {
        if (name.indexOf(k) !== -1) return FOOD_EMOJIS[k];
    }
    return "\ud83c\udf7d\ufe0f";
}

function getFoodColor(name) {
    var colors = ['#fff5f5','#f0f7ff','#f5fff0','#fffdf0','#f8f0ff','#fff0f5','#f0fffa'];
    var hash = 0;
    for (var i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return colors[Math.abs(hash) % colors.length];
}

/* Toast Notification System */
var Toast = {
    container: null,
    undoStack: [],
    init: function() {
        this.container = document.getElementById('toast-container');
    },
    show: function(msg, isError) {
        var el = document.createElement('div');
        el.className = 'toast' + (isError ? ' toast-error' : '');
        el.textContent = msg;
        this.container.appendChild(el);
        setTimeout(function() {
            el.classList.add('toast-out');
            setTimeout(function() { el.remove(); }, 200);
        }, 2000);
    },
    /* Show a toast with an undo button. callback is called when undo is clicked. */
    showUndo: function(msg, callback) {
        var self = this;
        var el = document.createElement('div');
        el.className = 'toast toast-undo';
        var textNode = document.createTextNode(msg);
        el.appendChild(textNode);
        var undoBtn = document.createElement('button');
        undoBtn.className = 'toast-undo-btn';
        undoBtn.textContent = '撤销';
        undoBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            el.classList.add('toast-out');
            setTimeout(function() { el.remove(); }, 200);
            callback();
        });
        el.appendChild(undoBtn);
        this.container.appendChild(el);
        setTimeout(function() {
            el.classList.add('toast-out');
            setTimeout(function() { el.remove(); }, 200);
        }, 5000);
    }
};

var Particles = {
    canvas: null, ctx: null, parts: [], running: false,

    init: function() {
        this.canvas = document.getElementById('particle-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', (function() { this.resize(); }).bind(this));
    },

    resize: function() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    },

    burst: function(x, y) {
        for (var i = 0; i < 60; i++) {
            var angle = (Math.PI * 2 * i) / 60 + (Math.random() - 0.5) * 0.3;
            var speed = 2 + Math.random() * 5;
            this.parts.push({
                x: x, y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: 1, decay: 0.012 + Math.random() * 0.015,
                size: 2 + Math.random() * 4,
                color: Math.random() > 0.3 ? '#f5a623' : '#ffd700'
            });
        }
        if (!this.running) this.animate();
    },

    animate: function() {
        this.running = true;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (var i = this.parts.length - 1; i >= 0; i--) {
            var p = this.parts[i];
            p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.life -= p.decay;
            if (p.life <= 0) { this.parts.splice(i, 1); continue; }
            this.ctx.globalAlpha = p.life;
            this.ctx.fillStyle = p.color;
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.globalAlpha = 1;
        if (this.parts.length > 0) {
            requestAnimationFrame((function() { this.animate(); }).bind(this));
        } else {
            this.running = false;
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
};

/* Main App */
var App = {
    tab: "random", mode: "all", exclude: new Set(), busy: false,
    data: { locations: [], foods: [], history: [], favorites: [] },

    init: function() {
        Toast.init();
        Particles.init();
        var cached = LS.load();
        if (cached) {
            this.data = cached;
            this.renderLocList(); this.renderFoodList(); this.renderHistory(); this.updateLocSelect();
        }
        this.bind(); this.bindPanels(); this.fetchFromServer();
    },

    saveToLS: function() {
        LS.save(this.data);
        this.queueSyncToServer();
    },

    queueSyncToServer: function() {
        if (this.syncTimer) clearTimeout(this.syncTimer);
        var self = this;
        this.syncTimer = setTimeout(function() {
            self.syncToServer();
        }, 500);
    },

    fetchFromServer: function() {
        var self = this;
        fetch('/api/data').then(function(r) { return r.json(); })
            .then(function(sd) {
                if (sd && (sd.locations !== undefined || sd.foods !== undefined)) {
                    self.data = sd; self.saveToLS(); self.renderLocList(); self.renderFoodList(); self.renderHistory(); self.updateLocSelect();
                }
            }).catch(function() {});
    },

    syncToServer: function() {
        fetch('/api/import', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(this.data) }).catch(function(){});
    },

    bind: function() {
        var self = this;
        document.querySelectorAll(".nav-tab").forEach(function(b) { b.addEventListener("click", function() { self.switchTab(b.dataset.tab); }); });
        document.querySelectorAll(".mode-pill").forEach(function(b) { b.addEventListener("click", function() { self.switchMode(b.dataset.mode); }); });
        document.getElementById("spin-btn").addEventListener("click", function() { self.spin(); });
        document.getElementById("spin-again").addEventListener("click", function() { self.spin(); });
        document.getElementById("add-location-form").addEventListener("submit", function(e) { e.preventDefault(); self.addLoc(); });
        document.getElementById("add-food-form").addEventListener("submit", function(e) { e.preventDefault(); self.addFood(); });
        document.getElementById("clear-exclude").addEventListener("click", function() { self.exclude.clear(); self.renderExclude(); });
        document.getElementById("export-data").addEventListener("click", function() { self.exportData(); });
        document.getElementById("import-data").addEventListener("click", function() { document.getElementById("import-file").click(); });
        document.getElementById("import-file").addEventListener("change", function(e) { self.importData(e); });
        document.getElementById("clear-history").addEventListener("click", function() {
            if (!confirm("\u786e\u5b9a\u8981\u6e05\u7a7a\u5386\u53f2\u8bb0\u5f55\u5417\uff1f")) return;
            self.data.history = []; self.saveToLS(); self.renderHistory();
        });
    },

    switchTab: function(tab) {
        this.tab = tab;
        document.querySelectorAll(".nav-tab").forEach(function(b) { b.classList.toggle("active", b.dataset.tab === tab); });
        document.querySelector(".draw-section").classList.toggle("hidden", tab !== "random");
        document.getElementById("tab-manage").classList.toggle("hidden", tab !== "manage");
        document.querySelector(".history-section").classList.toggle("hidden", tab !== "history");
        if (tab === "manage") { this.updateLocSelect(); this.renderLocList(); this.renderFoodList(); }
        if (tab === "history") this.renderHistory();
    },

    // Collapsible panel: reset form when collapsing via Escape or manual close
    bindPanels: function() {
        var self = this;
        document.querySelectorAll(".manage-panel").forEach(function(panel) {
            panel.addEventListener("toggle", function() {
                if (!panel.open) {
                    var form = panel.querySelector("form");
                    if (form) form.reset();
                }
            });
            // Keyboard: Enter/Space on summary handled by native <details>
        });
    },

    switchMode: function(mode) {
        this.mode = mode;
        document.querySelectorAll(".mode-pill").forEach(function(b) { b.classList.toggle("active", b.dataset.mode === mode); });
        document.getElementById("panel-location").classList.toggle("hidden", mode !== "location");
        document.getElementById("panel-price").classList.toggle("hidden", mode !== "price");
        document.getElementById("panel-exclude").classList.toggle("hidden", mode !== "exclude");
        if (mode === "location") this.updateLocSelect();
        if (mode === "exclude") { this.renderExclude(); return; }
        // Switching away from exclude: inform user, don't silently discard
        if (this.mode === "exclude" && mode !== "exclude" && this.exclude.size > 0) {
            var count = this.exclude.size;
            Toast.show('已清除排除列表，共 ' + count + ' 项');
            this.exclude.clear();
        }
    },

    spin: function() {
        if (this.busy) return;
        var foods = this.getFilteredFoods();
        if (!foods.length) { Toast.show('\u6ca1\u6709\u7b26\u5408\u6761\u4ef6\u7684\u98df\u7269\uff0c\u8bf7\u5148\u6dfb\u52a0\u98df\u7269\uff01', true); return; }
        this.busy = true;
        var btn = document.getElementById('spin-btn');
        var btnRect = btn.getBoundingClientRect();
        var hint = document.getElementById('draw-hint');
        var winnerArea = document.getElementById('winner-area');
        var subtitle = document.getElementById('subtitle-text');
        btn.classList.add('spinning');
        winnerArea.classList.add('hidden');
        document.getElementById('empty-state').classList.add('hidden');
        hint.textContent = '\u9009\u4e2d\u5566\uff01';
        subtitle.textContent = '\u547d\u8fd0\u5df2\u505a\u51fa\u9009\u62e9\u2026';
        setTimeout(function() {
            Particles.burst(btnRect.left + btnRect.width / 2, btnRect.top + btnRect.height / 2);
        }, 400);
        var dur = 3000, step = 80, total = Math.floor(dur / step);
        var idx = 0;
        var self = this;
        (function cycle() {
            var f = foods[Math.floor(Math.random() * foods.length)];
            hint.textContent = f.name;
            idx++;
            if (idx >= total) {
                var winner = foods[Math.floor(Math.random() * foods.length)];
                btn.classList.remove('spinning');
                self.showWinnerCard(winner);
                var hist = self.data.history;
                hist.unshift({ id: winner.id, food: winner.name, location: winner.location, price: winner.price, date: new Date().toLocaleString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).replace(/\//g,'-') });
                self.data.history = hist; self.saveToLS(); self.busy = false;
                subtitle.textContent = '\u4e0b\u4e00\u9910\uff1a' + winner.name;
                hint.textContent = '\u62bd\u4e2d\u5566';
            } else { setTimeout(cycle, step); }
        })();
    },

    showWinnerCard: function(winner) {
        var wa = document.getElementById("winner-area");
        var wc = document.getElementById("winner-card");
        document.getElementById("winner-card-img").textContent = getFoodEmoji(winner.name);
        document.getElementById("winner-card-img").style.background = getFoodColor(winner.name);
        document.getElementById("winner-card-name").textContent = winner.name;
        document.getElementById("winner-card-tags").innerHTML =
            '<span class="tag tag-red">' + (winner.location || '\u672a\u8bbe\u7f6e\u5730\u70b9') + '</span>' +
            '<span class="tag">' + winner.price + '\u5143</span>';
        wa.classList.remove("hidden");
        void wc.offsetHeight; wc.style.animation='none'; void wc.offsetHeight; wc.style.animation='';
    },


    getFilteredFoods: function() {
        var foods = this.data.foods.slice();
        if (this.mode === "location") {
            var loc = document.getElementById("random-location").value;
            if (loc) foods = foods.filter(function(f){ return f.location === loc; });
        } else if (this.mode === "price") {
            var minP = parseFloat(document.getElementById("price-min").value);
            var maxP = parseFloat(document.getElementById("price-max").value);
            if (!isNaN(minP)) foods = foods.filter(function(f){ return f.price >= minP; });
            if (!isNaN(maxP)) foods = foods.filter(function(f){ return f.price <= maxP; });
        } else if (this.mode === "exclude") {
            foods = foods.filter(function(f){ return !this.exclude.has(Number(f.id)); }.bind(this));
        }
        return foods;
    },

    addLoc: function() {
        var input = document.getElementById("location-name");
        var name = input.value.trim();
        if (!name) return;
        if (this.data.locations.indexOf(name) !== -1) { Toast.show('\u5730\u70b9\u5df2\u5b58\u5728', true); return; }
        this.data.locations.push(name); this.saveToLS(); input.value = '';
        this.renderLocList(); this.updateLocSelect();
    },

    addFood: function() {
        var locEl = document.getElementById("food-location");
        var nameEl = document.getElementById("food-name");
        var priceEl = document.getElementById("food-price");
        var loc = locEl.value;
        var name = nameEl.value.trim();
        var price = parseFloat(priceEl.value);

        // Reset previous error states
        [locEl, nameEl, priceEl].forEach(function(el) { el.classList.remove("field-error"); });

        if (!loc || !name || isNaN(price)) {
            var missing = [];
            if (!loc) { locEl.classList.add("field-error"); missing.push("地点"); }
            if (!name) { nameEl.classList.add("field-error"); missing.push("食物名称"); }
            if (isNaN(price)) { priceEl.classList.add("field-error"); missing.push("价格"); }
            Toast.show('请填写' + missing.join('、'), true);
            return;
        }
        this.data.foods.push({ id: Date.now(), name: name, location: loc, price: price });
        this.saveToLS(); nameEl.value=''; priceEl.value='';
        this.renderFoodList();
    },

    removeLoc: function(name) {
        if (!confirm('确定删除 "' + name + '"？')) return;
        var idx = this.data.locations.indexOf(name);
        if (idx !== -1) this.data.locations.splice(idx, 1);
        this.data.foods = this.data.foods.filter(function(f){ return f.location !== name; });
        var removedName = name;
        this.saveToLS(); this.renderLocList(); this.updateLocSelect();
        Toast.showUndo('已删除 "' + removedName + '"', (function() {
            App.data.locations.push(removedName);
            App.saveToLS();
            App.renderLocList();
            App.updateLocSelect();
        }).bind(this));
    },

    removeFood: function(id) {
        id = Number(id);
        var removedItem = null;
        for (var i = 0; i < this.data.foods.length; i++) {
            if (Number(this.data.foods[i].id) === id) {
                removedItem = this.data.foods[i];
                this.data.foods.splice(i, 1);
                break;
            }
        }
        this.saveToLS(); this.renderFoodList();
        if (removedItem) {
            var self = this;
            Toast.showUndo('已删除 "' + removedItem.name + '"', function() {
                self.data.foods.push(removedItem);
                self.saveToLS();
                self.renderFoodList();
            });
        }
    },

    renderLocList: function() {
        var el = document.getElementById("location-list");
        if (!this.data.locations.length) { el.innerHTML = '<div class="empty">\u6682\u65e0\u5730\u70b9</div>'; return; }
        var html = '';
        for (var i = 0; i < this.data.locations.length; i++) {
            html += '<div class="list-item"><span class="item-name">' + this.data.locations[i] + '</span><button class="btn-delete" data-name="' + this.data.locations[i] + '">\u5220\u9664</button></div>';
        }
        el.innerHTML = html;
        el.querySelectorAll(".btn-delete").forEach(function(b){ b.addEventListener("click", function(){ App.removeLoc(b.dataset.name); }); });
    },

    renderFoodList: function() {
        var el = document.getElementById("food-list");
        if (!this.data.foods.length) { el.innerHTML = '<div class="empty">\u6682\u65e0\u98df\u7269</div>'; return; }
        var html = '';
        for (var i = 0; i < this.data.foods.length; i++) {
            var f = this.data.foods[i];
            html += '<div class="list-item"><div class="item-left"><span>' + getFoodEmoji(f.name) + '</span><span class="item-name">' + f.name + '</span><span class="item-meta">' + f.location + ' \u00b7 ' + f.price + '\u5143</span></div><button class="btn-delete" data-id="' + f.id + '">\u5220\u9664</button></div>';
        }
        el.innerHTML = html;
        el.querySelectorAll(".btn-delete").forEach(function(b){ b.addEventListener("click", function(){ App.removeFood(b.dataset.id); }); });
    },

    renderHistory: function() {
        var slider = document.getElementById("history-slider");
        if (!this.data.history || !this.data.history.length) { if (slider) slider.innerHTML = '<div class="history-empty">\u6682\u65e0\u8bb0\u5f55</div>'; return; }
        var items = this.data.history.slice(0, 20);
        var html = '';
        for (var i = 0; i < items.length; i++) {
            var h = items[i];
            html += '<div class="history-item' + (i===0?' active':'') + '" data-food-id="' + h.id + '"><span class="history-item-emoji">' + getFoodEmoji(h.food) + '</span><span class="history-item-name">' + h.food + '</span><span class="history-item-detail">' + h.location + ' \u00b7 ' + h.price + '\u5143</span></div>';
        }
        if (slider) slider.innerHTML = html;
    },

    updateLocSelect: function() {
        var opts = '<option value="">\u9009\u62e9\u5730\u70b9</option>';
        for (var i = 0; i < this.data.locations.length; i++) {
            opts += '<option value="' + this.data.locations[i] + '">' + this.data.locations[i] + '</option>';
        }
        var s1 = document.getElementById("food-location");
        var s2 = document.getElementById("random-location");
        if (s1) s1.innerHTML = opts;
        if (s2) s2.innerHTML = opts;
    },

    renderExclude: function() {
        var el = document.getElementById("exclude-list");
        if (!this.data.foods.length) { el.innerHTML = '<div class="empty">暂无食物</div>'; return; }
        var self = this;
        var html = '';
        for (var i = 0; i < this.data.foods.length; i++) {
            var f = this.data.foods[i];
            html += '<button class="exclude-chip' + (self.exclude.has(Number(f.id)) ? ' excluded' : '') + '" data-id="' + f.id + '">' + getFoodEmoji(f.name) + ' ' + f.name + '</button>';
        }
        el.innerHTML = html;
        el.querySelectorAll(".exclude-chip").forEach(function(b) {
            b.addEventListener("click", function() {
                var id = Number(b.dataset.id);
                if (self.exclude.has(id)) self.exclude.delete(id); else self.exclude.add(id);
                b.classList.toggle("excluded");
            });
        });
    },

    exportData: function() {
        var b = new Blob([JSON.stringify(this.data, null, 2)], { type: "application/json" });
        var a = document.createElement("a"); a.href = URL.createObjectURL(b);
        a.download = "backup_" + new Date().toISOString().slice(0,10) + ".json"; a.click();
    },

    importData: function(e) {
        var file = e.target.files[0]; if (!file) return;
        var reader = new FileReader(); var self = this;
        reader.onload = function(ev) {
            try {
                var d = JSON.parse(ev.target.result);
                if (Array.isArray(d.locations) && Array.isArray(d.foods) && Array.isArray(d.history) && Array.isArray(d.favorites)) {
                    var foods = [];
                    d.foods.forEach(function(item) {
                        if (!item || typeof item !== 'object') return;
                        var id = Number(item.id);
                        if (isNaN(id)) return;
                        foods.push({
                            id: id,
                            location: String(item.location || ''),
                            name: String(item.name || ''),
                            price: Number(item.price) || 0
                        });
                    });
                    self.data = {
                        locations: d.locations.filter(function(item){ return typeof item === 'string'; }),
                        foods: foods,
                        history: d.history,
                        favorites: d.favorites.map(function(item){ return Number(item); }).filter(function(item){ return !isNaN(item); })
                    };
                    self.saveToLS(); self.renderLocList(); self.renderFoodList(); self.renderHistory(); self.updateLocSelect();
                    Toast.show('导入成功');
                } else { Toast.show('数据格式不正确', true); }
            } catch(err) { Toast.show('文件格式不正确', true); }
        };
        reader.readAsText(file); e.target.value = "";
    }
};

document.addEventListener("DOMContentLoaded", function() { App.init(); });
