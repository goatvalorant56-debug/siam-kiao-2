
// ======================================
// 1. กำหนดหมวดหมู่ของเว็บไซต์
// ======================================

const categories = {
    needs: {
        title: "ความต้องการ",
        description: "เลือกข้อความที่ต้องการสื่อสาร"
    },

    symptoms: {
        title: "อาการ",
        description: "เลือกข้อความเพื่อบอกอาการของคุณ"
    },

    feelings: {
        title: "ความรู้สึก",
        description: "เลือกข้อความเพื่อแสดงความรู้สึก"
    },

    people: {
        title: "บุคคล",
        description: "เลือกบุคคลที่ต้องการสื่อสารด้วย"
    }
};


// ======================================
// 2. เตรียมข้อมูลเริ่มต้น
// ======================================

const STORAGE_KEY = "siamKiaoItems";

function createId() {
    if (crypto.randomUUID) {
        return crypto.randomUUID();
    }

    return String(Date.now() + Math.random());
}

const defaultItems = [
    // ความต้องการ
    { category: "needs", emoji: "💧", text: "ฉันหิวน้ำ" },
    { category: "needs", emoji: "🍚", text: "ฉันหิวข้าว" },
    { category: "needs", emoji: "🚽", text: "ฉันต้องการเข้าห้องน้ำ" },
    { category: "needs", emoji: "🛌", text: "ฉันต้องการพักผ่อน" },
    { category: "needs", emoji: "🥶", text: "ฉันรู้สึกหนาว" },
    { category: "needs", emoji: "🥵", text: "ฉันรู้สึกร้อน" },

    // อาการ
    { category: "symptoms", emoji: "🤕", text: "ฉันปวดหัว" },
    { category: "symptoms", emoji: "🤢", text: "ฉันคลื่นไส้" },
    { category: "symptoms", emoji: "🤒", text: "ฉันไม่สบาย" },
    { category: "symptoms", emoji: "😵", text: "ฉันเวียนหัว" },
    { category: "symptoms", emoji: "😮‍💨", text: "ฉันเหนื่อย" },

    // ความรู้สึก
    { category: "feelings", emoji: "😊", text: "ฉันมีความสุข" },
    { category: "feelings", emoji: "😢", text: "ฉันเสียใจ" },
    { category: "feelings", emoji: "😨", text: "ฉันกลัว" },
    { category: "feelings", emoji: "😟", text: "ฉันกังวล" },
    { category: "feelings", emoji: "😡", text: "ฉันไม่พอใจ" },

    // บุคคล
    { category: "people", emoji: "👩", text: "แม่" },
    { category: "people", emoji: "👨", text: "พ่อ" },
    { category: "people", emoji: "👵", text: "คุณยาย" },
    { category: "people", emoji: "👨‍⚕️", text: "คุณหมอ" },
    { category: "people", emoji: "👩‍🏫", text: "คุณครู" }
].map(item => ({
    ...item,
    id: createId(),
    image: ""
}));


// ======================================
// 3. ฟังก์ชันจัดการข้อมูล
// ======================================

function cleanImageUrl(value) {
    if (!value) return "";

    try {
        const url = new URL(value);

        if (
            url.protocol === "https:" ||
            url.protocol === "http:"
        ) {
            return url.href;
        }
    } catch (error) {
        return "";
    }

    return "";
}

function normalizeItem(item) {
    if (!item || typeof item.text !== "string") {
        return null;
    }

    const text = item.text.trim();

    if (
        !text ||
        !Object.hasOwn(categories, item.category)
    ) {
        return null;
    }

    return {
        id: String(item.id || createId()),
        category: item.category,
        text: text.slice(0, 60),
        emoji: String(item.emoji || "💬").slice(0, 12),
        image: cleanImageUrl(item.image)
    };
}

function loadItems() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
            return [...defaultItems];
        }

        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {
            return [...defaultItems];
        }

        const validItems = parsedData
            .map(normalizeItem)
            .filter(item => item !== null);

        return validItems.length > 0
            ? validItems
            : [...defaultItems];

    } catch (error) {
        console.error("ไม่สามารถโหลดข้อมูลได้", error);
        return [...defaultItems];
    }
}

let items = loadItems();

function saveItems() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(items)
        );

        return true;

    } catch (error) {
        console.error("ไม่สามารถบันทึกข้อมูลได้", error);
        showStatus("ไม่สามารถบันทึกข้อมูลได้ กรุณาตรวจสอบพื้นที่จัดเก็บ");
        return false;
    }
}


// ======================================
// 4. เชื่อมต่อ HTML กับ JavaScript
// ======================================

const messageGrid = document.getElementById("messageGrid");
const categoryTitle = document.getElementById("categoryTitle");
const categoryDescription = document.getElementById("categoryDescription");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const statusMessage = document.getElementById("statusMessage");

const addButton = document.getElementById("addButton");
const stopSpeechButton = document.getElementById("stopSpeechButton");

const editorDialog = document.getElementById("editorDialog");
const editorForm = document.getElementById("editorForm");

const itemText = document.getElementById("itemText");
const itemEmoji = document.getElementById("itemEmoji");
const itemImage = document.getElementById("itemImage");
const itemCategory = document.getElementById("itemCategory");

const dialogTitle = document.getElementById("dialogTitle");

let currentCategory = "needs";
let editingId = null;

function showStatus(message) {
    statusMessage.textContent = message;
}


// ======================================
// 5. แสดงข้อความบนเว็บไซต์
// ======================================

function renderMessages() {

    // เปลี่ยนชื่อและคำอธิบายหมวดหมู่
    categoryTitle.textContent =
        categories[currentCategory].title;

    categoryDescription.textContent =
        categories[currentCategory].description;

    // เปลี่ยนสถานะปุ่มหมวดหมู่
    document.querySelectorAll(".category-button")
        .forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.category === currentCategory
            );
        });

    // ค้นหาข้อความในหมวดหมู่ปัจจุบัน
    const searchText = searchInput.value
        .trim()
        .toLocaleLowerCase();

    const filteredItems = items.filter(item => {
        return (
            item.category === currentCategory &&
            item.text.toLocaleLowerCase().includes(searchText)
        );
    });

    // ล้างข้อความเก่าก่อนสร้างใหม่
    messageGrid.replaceChildren();

    emptyState.hidden = filteredItems.length !== 0;

    // สร้างกล่องข้อความ
    filteredItems.forEach(item => {

        const card = document.createElement("article");
        card.className = "message-card";

        // ปุ่มสำหรับอ่านข้อความ
        const speakButton = document.createElement("button");
        speakButton.type = "button";
        speakButton.className = "message-main";
        speakButton.setAttribute(
            "aria-label",
            `อ่านออกเสียง ${item.text}`
        );

        // พื้นที่แสดง Emoji หรือรูปภาพ
        const visual = document.createElement("span");
        visual.className = "message-visual";

        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = "";

            image.addEventListener("error", () => {
                const fallback = document.createElement("span");
                fallback.textContent = item.emoji;
                visual.replaceChildren(fallback);
            });

            visual.appendChild(image);

        } else {
            visual.textContent = item.emoji;
        }

        const text = document.createElement("span");
        text.className = "message-text";
        text.textContent = item.text;

        speakButton.append(visual, text);

        speakButton.addEventListener("click", () => {
            speakText(item.text);
        });

        // กลุ่มปุ่มแก้ไขและลบ
        const actions = document.createElement("div");
        actions.className = "card-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "✏️ แก้ไข";
        editButton.setAttribute("aria-label", `แก้ไข ${item.text}`);

        editButton.addEventListener("click", () => {
            openEditor(item);
        });

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "🗑️ ลบ";
        deleteButton.setAttribute("aria-label", `ลบ ${item.text}`);

        deleteButton.addEventListener("click", () => {
            deleteItem(item.id);
        });

        actions.append(editButton, deleteButton);
        card.append(speakButton, actions);

        messageGrid.appendChild(card);
    });
}


// ======================================
// 6. ระบบเปลี่ยนหมวดหมู่
// ======================================

document.querySelectorAll(".category-button")
    .forEach(button => {

        button.addEventListener("click", () => {

            currentCategory = button.dataset.category;

            searchInput.value = "";

            renderMessages();
        });
    });


// ======================================
// 7. ระบบค้นหาข้อความ
// ======================================

searchInput.addEventListener("input", () => {
    renderMessages();
});


// ======================================
// 8. ระบบอ่านข้อความเป็นเสียงภาษาไทย
// ======================================

function speakText(text) {

    if (
        !("speechSynthesis" in window) ||
        typeof SpeechSynthesisUtterance === "undefined"
    ) {
        showStatus("เบราว์เซอร์นี้ไม่รองรับระบบเสียงพูด");
        return;
    }

    // หยุดเสียงเก่าก่อนอ่านข้อความใหม่
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    utterance.lang = "th-TH";
    utterance.rate = 0.9;
    utterance.pitch = 1;

    // เลือกเสียงภาษาไทยหากอุปกรณ์มีให้ใช้
    const voices = window.speechSynthesis.getVoices();

    const thaiVoice = voices.find(voice =>
        voice.lang.toLowerCase().startsWith("th")
    );

    if (thaiVoice) {
        utterance.voice = thaiVoice;
    }

    utterance.onstart = () => {
        showStatus(`กำลังพูด: ${text}`);
    };

    utterance.onend = () => {
        showStatus("พร้อมใช้งาน");
    };

    utterance.onerror = () => {
        showStatus("เกิดปัญหากับระบบเสียง");
    };

    window.speechSynthesis.speak(utterance);
}


// ปุ่มหยุดเสียง
stopSpeechButton.addEventListener("click", () => {

    if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        showStatus("หยุดเสียงแล้ว");
    }
});


// ======================================
// 9. เปิดหน้าต่างเพิ่มและแก้ไขข้อความ
// ======================================

function openEditor(item = null) {

    editorForm.reset();

    if (item) {
        // โหมดแก้ไข
        editingId = item.id;

        dialogTitle.textContent = "แก้ไขข้อความ";

        itemText.value = item.text;
        itemEmoji.value = item.emoji;
        itemImage.value = item.image || "";
        itemCategory.value = item.category;

    } else {
        // โหมดเพิ่ม
        editingId = null;

        dialogTitle.textContent = "เพิ่มข้อความใหม่";

        itemCategory.value = currentCategory;
        itemEmoji.value = "💬";
    }

    editorDialog.showModal();
}


// ปุ่มเพิ่มข้อความ
addButton.addEventListener("click", () => {
    openEditor();
});


// ปุ่มยกเลิก
document.getElementById("cancelButton")
    .addEventListener("click", () => {
        editorDialog.close();
    });


// ======================================
// 10. บันทึกข้อความ
// ======================================

editorForm.addEventListener("submit", event => {

    event.preventDefault();

    const text = itemText.value.trim();
    const emoji = itemEmoji.value.trim() || "💬";
    const category = itemCategory.value;
    const image = cleanImageUrl(itemImage.value.trim());

    if (!text) {
        showStatus("กรุณากรอกข้อความ");
        return;
    }

    if (itemImage.value.trim() && !image) {
        showStatus("กรุณาใส่ลิงก์รูปภาพ HTTP หรือ HTTPS ที่ถูกต้อง");
        return;
    }

    if (editingId) {

        // ค้นหาข้อมูลเดิมที่ต้องการแก้ไข
        items = items.map(item => {

            if (item.id === editingId) {
                return {
                    ...item,
                    text,
                    emoji,
                    category,
                    image
                };
            }

            return item;
        });

        showStatus("แก้ไขข้อความเรียบร้อยแล้ว");

    } else {

        // เพิ่มข้อมูลใหม่เข้า Array
        items.push({
            id: createId(),
            text,
            emoji,
            category,
            image
        });

        showStatus("เพิ่มข้อความเรียบร้อยแล้ว");
    }

    saveItems();

    currentCategory = category;

    editorDialog.close();

    searchInput.value = "";

    renderMessages();
});


// ======================================
// 11. ระบบลบข้อความ
// ======================================

function deleteItem(id) {

    const item = items.find(item => item.id === id);

    if (!item) return;

    const confirmed = confirm(
        `คุณต้องการลบข้อความ "${item.text}" หรือไม่?`
    );

    if (!confirmed) return;

    items = items.filter(item => item.id !== id);

    saveItems();

    renderMessages();

    showStatus("ลบข้อความเรียบร้อยแล้ว");
}


// ======================================
// 12. ส่งออกข้อมูลเป็น JSON
// ======================================

document.getElementById("exportButton")
    .addEventListener("click", () => {

        const exportData = {
            app: "Siam Kiao",
            version: 1,
            exportedAt: new Date().toISOString(),
            items: items
        };

        const json = JSON.stringify(exportData, null, 2);

        const blob = new Blob(
            [json],
            { type: "application/json" }
        );

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = "siam-kiao-backup.json";

        link.click();

        URL.revokeObjectURL(url);

        showStatus("ส่งออกข้อมูลสำเร็จแล้ว");
    });


// ======================================
// 13. นำเข้าข้อมูลจาก JSON
// ======================================

const importButton = document.getElementById("importButton");
const importFile = document.getElementById("importFile");

importButton.addEventListener("click", () => {
    importFile.click();
});

importFile.addEventListener("change", async event => {

    const file = event.target.files[0];

    if (!file) return;

    try {

        const fileText = await file.text();
        const parsedData = JSON.parse(fileText);

        const importedData = Array.isArray(parsedData)
            ? parsedData
            : parsedData.items;

        if (!Array.isArray(importedData)) {
            throw new Error("รูปแบบไฟล์ไม่ถูกต้อง");
        }

        const importedItems = importedData
            .map(normalizeItem)
            .filter(item => item !== null);

        if (importedItems.length === 0) {
            throw new Error("ไม่พบข้อมูลข้อความที่ถูกต้องในไฟล์");
        }

        const confirmed = confirm(
            `พบข้อมูล ${importedItems.length} รายการ\n` +
            "การนำเข้าจะทดแทนข้อมูลเดิมทั้งหมด ต้องการดำเนินการหรือไม่?"
        );

        if (!confirmed) return;

        items = importedItems;

        saveItems();

        currentCategory = items[0].category;
        searchInput.value = "";

        renderMessages();

        showStatus(`นำเข้าข้อมูลสำเร็จ ${items.length} รายการ`);

    } catch (error) {

        console.error("Import error:", error);

        showStatus(`นำเข้าข้อมูลไม่สำเร็จ: ${error.message}`);

    } finally {

        // เพื่อให้เลือกไฟล์เดิมซ้ำได้
        importFile.value = "";
    }
});


// ======================================
// 14. เริ่มต้นเว็บไซต์
// ======================================

renderMessages();

showStatus("Siam Kiao พร้อมใช้งานแล้ว");
