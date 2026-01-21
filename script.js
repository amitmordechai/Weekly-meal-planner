//constant and data
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const CATEGORIES = ["Breakfast", "Lunch", "Dinner"];

let familyMembers = ["Ofir", "Maayan", "Amit", "Romy", "Hadar", "Libby"];

let mealOptions = {
    Breakfast: ["Scrambled Eggs", "Pancakes", "Toast"],
    Lunch: ["Pasta", "Chicken salad", "Pizza"],
    Dinner: ["Soup", "Chicken and potatoes", "Rice"]
};

let mealIngredients = {
    "Scrambled Eggs": ["Eggs", "Butter"],
    "Pancakes": ["Flour", "Milk", "Eggs", "Sugar"],
    "Toast": ["Bread", "Butter", "Jam"],
    "Pasta": ["Pasta", "Tomato sauce"],
    "Chicken salad": ["Chicken", "Lettuce", "Tomato", "Onion"],
    "Pizza": ["Pizza dough", "Tomato sauce", "Cheese", "Olives"],
    "Soup": ["Vegetables"],
    "Chicken and potatoes": ["Chicken", "Potatoes"],
    "Rice": ["Rice"]
};


let mealData = {};
let shoppingList = [];
let extraItems = [];
let currentDay = "Sunday";


//empty week
function createEmptyWeek(){
    const data = {};
    DAYS.forEach(day => {
        data[day] = {};
        CATEGORIES.forEach(cat => {
            data[day][cat] = Array(familyMembers.length).fill("");
        });
    });
    return data;
};


//save data in local storage
function saveData(){
    localStorage.setItem("mealData", JSON.stringify(mealData));
    localStorage.setItem("familyMembers", JSON.stringify(familyMembers));
    localStorage.setItem("mealOptions", JSON.stringify(mealOptions));
    localStorage.setItem("mealIngredients", JSON.stringify(mealIngredients));
    localStorage.setItem("shoppingList", JSON.stringify(shoppingList));
    localStorage.setItem("extraItems", JSON.stringify(extraItems));
};


//load data from local storage
function loadData(){
    mealData = JSON.parse(localStorage.getItem("mealData"))||createEmptyWeek();
    familyMembers = JSON.parse(localStorage.getItem("familyMembers"))||familyMembers;
    mealOptions = JSON.parse(localStorage.getItem("mealOptions"))||mealOptions;
    mealIngredients = JSON.parse(localStorage.getItem("mealIngredients"))||mealIngredients;
    shoppingList = JSON.parse(localStorage.getItem("shoppingList"))||[];
    extraItems = JSON.parse(localStorage.getItem("extraItems"))||[];
};


//feedback messages
function showFeedback(text){
    const box = document.getElementById("feedback");
    box.textContent = text;
    box.classList.add("show");
    setTimeout(() => box.classList.remove("show"), 1500);
};


//views
const views = document.querySelectorAll(".view");
function showView(id){
    views.forEach(view => view.classList.add("hidden"));
    document.getElementById(id).classList.remove("hidden");
};


//buttons
document.addEventListener("click", e => {
    const action = e.target.dataset.action;
    if(!action) return;

    if(action === "open-planner"){
        showView("view_planner");
        buildMealPlanner();
    }

    if(action === "open-shopping"){
        showView("view_shopping");
        renderShoppingList();
    }

    if(action === "open-overview"){
        showView("view_overview");
        renderOverview();
    }

    if(action === "back"){
        showView("view_dashboard");
    }

    if(action === "reset"){
        if(confirm("Are you sure you want to reset the week?")){
            mealData = createEmptyWeek();
            shoppingList = [];
            mealOptions = {
                Breakfast: ["Scrambled Eggs", "Pancakes", "Toast"],
                Lunch: ["Pasta", "Chicken salad", "Pizza"],
                Dinner: ["Soup", "Chicken and potatoes", "Rice"]
            };
            mealIngredients = {
                "Scrambled Eggs": ["Eggs", "Butter"],
                "Pancakes": ["Flour", "Milk", "Eggs", "Sugar"],
                "Toast": ["Bread", "Butter", "Jam"],
                "Pasta": ["Pasta", "Tomato sauce"],
                "Chicken salad": ["Chicken", "Lettuce", "Tomato", "Onion"],
                "Pizza": ["Pizza dough", "Tomato sauce", "Cheese", "Olives"],
                "Soup": ["Vegetables"],
                "Chicken and potatoes": ["Chicken", "Potatoes"],
                "Rice": ["Rice"]
            };            
            updateShoppingList();
            saveData();
            showView("view_dashboard");
            showFeedback("Week reset!")
        };
    }

    if(action === "add-member"){
        const name = prompt("enter family member name:");
        if(!name) return;

        familyMembers.push(name);

        DAYS.forEach(day => {
            CATEGORIES.forEach(cat => {
                mealData[day][cat].push("");
            });
        });
        saveData();
        showFeedback(name + " added");
    }

    if(action === "remove-member"){
        const name = prompt("Enter the name you want to remove:");
        const index = familyMembers.indexOf(name);

        if(index === -1){
            showFeedback("Name not found");
            return;
        };
        familyMembers.splice(index, 1);

        DAYS.forEach(day => {
            CATEGORIES.forEach(cat => {
                mealData[day][cat].splice(index, 1);
            });
        });
        saveData();
        showFeedback(name + " removed");
    }

    if(action === "open-report"){
        showView("view_report");
        renderReport();
    }
});


//manage meals
document.getElementById("manage_meals_btn").addEventListener("click", () => {
    const box = document.getElementById("manage_meals");
    if(box.classList.contains("hidden")){
        box.classList.remove("hidden");
        renderManageMeals();
    }
    else{
        box.classList.add("hidden");
    }
});


//add new meal
document.getElementById("add_meal_btn").addEventListener("click", () => {
    const input = prompt("Enter meal category (Breakfast, Lunch, Dinner):");
    if(!input) return;
    const normalized = input.trim().toLowerCase();
    const category = CATEGORIES.find(
        c => c.toLocaleLowerCase() === normalized
    );

    if(!category){
        showFeedback("Invalid category");
        return;
    }

    const mealName = prompt("Enter meal name:");
    if (!mealName) return;

    if(mealOptions[category].includes(mealName)){
        showFeedback("Meal already exists in " + category);
        return;
    }

    const name = prompt("Enter ingredient name:");
    if(!name) return;

    const ingredients = name.split(",");
     
    mealOptions[category].push(mealName);
    mealIngredients[mealName] = ingredients;

    showFeedback("Meal " + mealName + " added to " + category);
    buildMealPlanner();
    saveData();
});


//delete meal 
function deleteMeal(category, mealName){
    if(!confirm("Delete " + mealName + "?")) return;

    //delete meal from options
    mealOptions[category] = mealOptions[category].filter(m => m !== mealName);

    //delete meal from planned meals
    DAYS.forEach(day => {
        const mealsForCategory = mealData[day][category];

        for (let i = 0; i < mealsForCategory.length; i++){
            if (mealsForCategory[i] === mealName){
                mealsForCategory[i] = "";       
            }
        };
    });
    //delete from ingredients 
    delete mealIngredients[mealName];

    updateShoppingList();
    saveData();
    buildMealPlanner();
    renderManageMeals();
    showFeedback(mealName + " deleted");
};


//add extra item
document.getElementById("add_extra_item_btn").addEventListener("click", () => {
    const name = prompt("Enter item name:");
    if(!name) return;

    const quantityInput = prompt("Enter quantity:");
    const quantity = parseInt(quantityInput, 10) || 1;

    extraItems.push({
        name: name,
        quantity: quantity,
        bought: false
    });
    saveData();
    renderShoppingList();
    showFeedback("Extra item added");
});


//meal planner 
function buildMealPlanner(){
    const container = document.getElementById("meal_planner");
    container.innerHTML = "";

    const day = currentDay;
    const daySection = document.createElement("section");
    daySection.className = "day-section";

    const title = document.createElement("h3");
    title.textContent = day;
    daySection.appendChild(title);

        CATEGORIES.forEach(cat => {
            const catTitle = document.createElement("h4");
            catTitle.textContent = cat;
            daySection.appendChild(catTitle);

            familyMembers.forEach((member, i) => {
                const row = document.createElement("div");
                row.className = "meal-row";

                const label = document.createElement("label");
                label.textContent = member;

                const select = document.createElement("select");
                select.innerHTML = `<option value="">Choose</option>`;

                mealOptions[cat].forEach(meal => {
                    const option = document.createElement("option");
                    option.value = meal;
                    option.textContent = meal;
                    select.appendChild(option);
                });

                select.value = mealData[day][cat][i];

                select.addEventListener("change", () => {
                    mealData[day][cat][i] = select.value;
                    updateShoppingList();
                    saveData();
                });

                row.append(label, select);
                daySection.appendChild(row);
            });
        });
        container.appendChild(daySection);
};


//shopping list
function updateShoppingList(){
    const items = {};

    //count ingredients from planned meals
    DAYS.forEach(day => {
        CATEGORIES.forEach(cat => {
            mealData[day][cat].forEach(meal => {
                if (meal && mealIngredients[meal]) {
                    mealIngredients[meal].forEach(ing => {
                        const name = ing.trim(); 
                        items[name] = (items[name] || 0) + 1;
                    });
                }
            });
        });
    });

    shoppingList = [];

    for(let name in items){
        shoppingList.push({
            name: name,
            quantity: items[name],
            bought: false
        });
    }
    saveData();
    renderShoppingList();
};


//print shopping list
document.getElementById("print_list_btn").addEventListener("click", () => {
    let content = "";
    content += "<h2> Shopping list</h2>";
    content += "<ul>";

    shoppingList.forEach(item => {
        content += "<li>" + item.name + " (" + item.quantity + ")" + "</li>";
    });

    extraItems.forEach(item => {
        content += "<li>" + item.name + " (" + item.quantity + ")" + "</li>";
    });

    content += "</ul>";

    const win = window.open("", "", "width=600, height=600");
    win.document.write(content);
    win.document.close();
    win.print();
});


//show in shopping list
function renderShoppingList(){
    const mealsUl = document.getElementById("shopping_list");
    const extrasUl = document.getElementById("extras_list");

    mealsUl.innerHTML = "";
    extrasUl.innerHTML = "";

    if(shoppingList.length === 0){
        mealsUl.innerHTML = "<li class='empty'>No items yet</li>";
    } 
    else {
        shoppingList.forEach((item, index) => {
            const li = document.createElement("li");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = item.bought;
            checkbox.addEventListener("change", () => {
                item.bought = checkbox.checked;
                saveData();
            });

            const textBox = document.createElement("div");

            const nameText = document.createElement("span");
            nameText.textContent = item.name;

            const detailText = document.createElement("div");
            detailText.textContent = "Used in " + item.quantity + " planned meals";
            detailText.style.fontSize = "0.85em";
            detailText.style.color = "#666";
            textBox.append(nameText, detailText);

            const removeBtn = document.createElement("button");
            removeBtn.textContent = "x";
            removeBtn.addEventListener("click", () => {
                shoppingList.splice(index, 1);
                saveData();
                renderShoppingList();
            });

            li.append(checkbox, textBox, removeBtn);
            mealsUl.appendChild(li);
        });
    }

    if(extraItems.length === 0){
        extrasUl.innerHTML = "<li class='empty'>No extra items</li>";
    } 
    else {
        extraItems.forEach((item, index) => {
            const li = document.createElement("li");

            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = item.bought;
            checkbox.addEventListener("change", () => {
                item.bought = checkbox.checked;
                saveData();
            });

            const text = document.createElement("span");
            text.textContent = item.name + " (" + item.quantity + ")";
            const removeBtn = document.createElement("button");
            removeBtn.textContent = "x";
            removeBtn.addEventListener("click", () => {
                extraItems.splice(index, 1);
                saveData();
                renderShoppingList();
            });

            li.append(checkbox, text, removeBtn);
            extrasUl.appendChild(li);
        });
    }
};


//manage meals
function renderManageMeals(){
    const box = document.getElementById("manage_meals");
    box.innerHTML = "";

    for(let cat in mealOptions){
        const title = document.createElement("h4");
        title.textContent = cat;
        box.appendChild(title);

        mealOptions[cat].forEach(meal => {
            const row = document.createElement("div");
            row.className = "manage-meal-row";

            const name = document.createElement("span");
            name.textContent = meal;

            const btn = document.createElement("button");
            btn.textContent = "Delete";
            btn.onclick = () => deleteMeal(cat, meal);

            row.appendChild(name);
            row.appendChild(btn);
            box.appendChild(row);
        });
    };
};


//weekly overview
function renderOverview(selectedDay = "all"){
    const box = document.getElementById("overview_content");
    box.innerHTML = "";

    let hasMeals = false;

    DAYS.forEach(day => {
        if(selectedDay !== "all" && day !== selectedDay) return;

        const daySection = document.createElement("div");
        daySection.className = "overview-day";

        const dayHeader = document.createElement("h3");
        dayHeader.textContent = day;
        dayHeader.style.cursor = "pointer";
        dayHeader.addEventListener("click", () => {
            daySection.querySelector(".overview-day-content").classList.toggle("hidden");
        });

        const dayContent = document.createElement("div");
        dayContent.className = "overview-day-content";

        CATEGORIES.forEach(cat => {
            const catHeader = document.createElement("h4");
            catHeader.textContent = cat;
            const catList = document.createElement("ul");

            mealData[day][cat].forEach((meal, i) => {
                if (meal) {
                    hasMeals = true;
                    const li = document.createElement("li");
                    li.textContent = familyMembers[i] + ": " + meal;
                    catList.appendChild(li);
                };
            });
            dayContent.appendChild(catHeader);
            dayContent.appendChild(catList);
        });
        daySection.appendChild(dayHeader);
        daySection.appendChild(dayContent);
        box.appendChild(daySection);
    });
    if(!hasMeals){
        box.innerHTML = "<p class='empty'>No meals yet</p>";
    };
};


//weekly report
function renderReport(){
    const box = document.getElementById("report");
    box.innerHTML = "";

    let totalMeals = 0;
    let mealCount = {};
    let memberCount = {};
    let categoryCount = {};

    familyMembers.forEach(m => memberCount[m] = 0);
    CATEGORIES.forEach(c => categoryCount[c] = 0);

    DAYS.forEach(day => {
        CATEGORIES.forEach(cat => {
            mealData[day][cat].forEach((meal, i) => {
                if (meal){
                    totalMeals++;
                    memberCount[familyMembers[i]]++;
                    categoryCount[cat]++;
                    mealCount[meal] = (mealCount[meal] || 0) + 1;
                }
            });
        });
    });
    
    let mostCommonMeal = "None";
    let mostMealCount = 0;

    for(let meal in mealCount){
        if(mealCount[meal] > mostMealCount){
            mostMealCount = mealCount[meal];
            mostCommonMeal = meal;
        }
    }

    let mostActiveMember = "None";
    let maxMemberMeals = 0;
    for(let member in memberCount){
        if(memberCount[member] > maxMemberMeals){
            maxMemberMeals = memberCount[member];
            mostActiveMember = member;
        }
    }    

    let mostUsedCategory = "None";
    let maxCategoryMeals = 0;
    for(let cat in categoryCount){
        if(categoryCount[cat] > maxCategoryMeals){
            maxCategoryMeals = categoryCount[cat];
            mostUsedCategory = cat;
        }
    }

    let content = "";
    content += "<div class='report-card'>";
    content += "<h3>Weekly summary</h3>";
    content += "<p>Total meals planned: " + totalMeals + "</p>";
    content += "<p>Average meals per day: " + (totalMeals / 7).toFixed(1) + "</p>";
    content += "</div>";

    content += "<div class='report-card'>";
    content += "<h3>Meal patterns</h3>";
    content += "<p>Most common meal: " + mostCommonMeal + "</p>";
    content += "<p>Times this meal used: " + mostMealCount + "</p>";
    content += "</div>";

    content += "<div class='report-card'>";
    content += "<h3>Category balance</h3>";
    content += "<p>Most planned meals category: " + mostUsedCategory + "</p>";
    content += "</div>";

    content += "<div class='report-card'>";
    content += "<h3>Family overview</h3>";
    content += "<p>Most meals planned for: " + mostActiveMember + "</p>";
    content += "</div>";
    box.innerHTML = content;
}


//starting setup
window.addEventListener("DOMContentLoaded", () => {
    loadData();
    if (!Object.keys(mealData).length){
        mealData = createEmptyWeek();
    }

    updateShoppingList();
    showView("view_dashboard");

    //meal planner day select
    const daySelect = document.getElementById("day_select");
    DAYS.forEach(day => {
        const option = document.createElement("option");
        option.value = day;
        option.textContent = day;
        daySelect.appendChild(option)
    });

    daySelect.value = currentDay;
    daySelect.addEventListener("change", (e) => {
        currentDay = e.target.value;
        buildMealPlanner();
    });

    //overview day select
    const overviewDaySelect = document.getElementById("overview_day_select");
    const allOption = document.createElement("option");
    allOption.value = "all";
    allOption.textContent = "All days";
    overviewDaySelect.appendChild(allOption);

    DAYS.forEach(day => {
        const option = document.createElement("option");
        option.value = day;
        option.textContent = day;
        overviewDaySelect.appendChild(option);
    });

    let selectedDay = "all";
    overviewDaySelect.addEventListener("change", (e) => {
        selectedDay = e.target.value;
        renderOverview(selectedDay);
    });
    
    buildMealPlanner();
    renderOverview(selectedDay);
    showFeedback("Meal planner ready");
});