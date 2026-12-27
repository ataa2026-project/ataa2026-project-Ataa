const params = new URLSearchParams(window.location.search);

const campaign = params.get("campaign");

const campaignNames = {

    medical: "الحالات الطبية",

    humanitarian: "الحالات الإنسانية",

    food: "دعم الغذاء"

};

const campaignName = document.getElementById("campaignName");

if (campaignName) {

    campaignName.textContent = campaignNames[campaign] || "لم يتم اختيار حملة";

}
const savedDonations = JSON.parse(localStorage.getItem("campaignDonations")) || {};

const campaignCards = document.querySelectorAll(".campaign-card[data-campaign]");

campaignCards.forEach(function(card) {

    const campaign = card.dataset.campaign;

    const goal = Number(card.dataset.goal);

    const originalRaised = Number(card.dataset.raised);

    const raised = originalRaised + Number(savedDonations[campaign] || 0);

    const percentage = Math.min((raised / goal) * 100, 100);

    card.querySelector(".raised-amount").textContent =

        "تم جمع " + raised.toLocaleString("en-US") +

        " د.ل من أصل " + goal.toLocaleString("en-US") + " د.ل";

    card.querySelector(".progress-text").textContent =

        "اكتملت الحملة بنسبة " + Math.round(percentage) + "%";

    card.querySelector(".progress-fill").style.width = percentage + "%";

});
const donateForm = document.getElementById("donateForm");

if (donateForm) {

    donateForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const amount = Number(document.getElementById("donationAmount").value);
       const campaignTitle = new URLSearchParams(window.location.search).get("title");

        if (amount <= 0) {

            alert("يرجى إدخال مبلغ صحيح");

            return;

        }

        const savedDonations = JSON.parse(localStorage.getItem("campaignDonations")) || {};

        const donationKey = campaignTitle || campaign;

      savedDonations[donationKey] = Number(savedDonations[donationKey] || 0) + amount;

        localStorage.setItem("campaignDonations", JSON.stringify(savedDonations));

      document.getElementById("successMessage").textContent = "تم تسجيل مساهمتك بقيمة " + amount + " د.ل بنجاح";

    });

}
// إرسال طلب إنشاء حملة

const createCampaignForm = document.getElementById("createCampaignForm");
console.log("صفحة إنشاء الحملة تعمل");
if (createCampaignForm) {

    createCampaignForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const newCampaign = {

            owner: document.getElementById("ownerName").value,

            title: document.getElementById("newCampaignTitle").value,

            type: document.getElementById("newCampaignType").value,

            goal: document.getElementById("newCampaignGoal").value,

            description: document.getElementById("newCampaignDescription").value

        };

        const requests = JSON.parse(localStorage.getItem("campaignRequests")) || [];

        requests.push(newCampaign);

        localStorage.setItem("campaignRequests", JSON.stringify(requests));

       const campaignSuccess = document.getElementById("campaignSuccess");

campaignSuccess.textContent = 
    "تم استلام طلب حملتك بنجاح. طلبك الآن قيد المراجعة، وسيتم نشره بعد الموافقة عليه.";
campaignSuccess.style.display = "block";

        createCampaignForm.reset();

    });

}
   


const campaignRequestsList = document.getElementById("campaignRequestsList");

if (campaignRequestsList) {

    const requests = JSON.parse(localStorage.getItem("campaignRequests")) || [];

    const totalRequests = document.getElementById("totalRequests");

    const pendingRequests = document.getElementById("pendingRequests");

    const approvedRequests = document.getElementById("approvedRequests");

    function updateAdminSummary() {

        if (totalRequests) {

            totalRequests.textContent = requests.length;

        }

        if (pendingRequests) {

            pendingRequests.textContent = requests.filter(function(request) {

                return (request.status || "pending") === "pending";

            }).length;

        }

        if (approvedRequests) {

            approvedRequests.textContent = requests.filter(function(request) {

                return request.status === "approved";

            }).length;

        }

    }

    updateAdminSummary();

    if (requests.length === 0) {

        campaignRequestsList.textContent = "لا توجد طلبات حملات حالياً.";

    } else {

        requests.forEach(function(request) {

            const card = document.createElement("div");

            card.className = "request-card";

            const title = document.createElement("h3");

            title.textContent = request.title;

            const owner = document.createElement("p");

            owner.textContent = "صاحب الحملة: " + request.owner;

            const type = document.createElement("p");

           const campaignTypes = {
           medical: "حالات طبية",
           humanitarian: "حالات إنسانية",
       food: "دعم الغذاء",
        emergency: "حالات طارئة"
 };   
         type.textContent = "نوع الحملة: " + (campaignTypes[request.type] || request.type);

            const goal = document.createElement("p");
            goal.textContent = "المبلغ المطلوب: " + request.goal + " د.ل";

            const description = document.createElement("p");

            description.textContent = request.description;

            const status = document.createElement("p");

            const currentStatus = request.status || "pending";

            if (currentStatus === "approved") {

                status.textContent = "حالة الطلب: تمت الموافقة";

            } else if (currentStatus === "rejected") {

                status.textContent = "حالة الطلب: مرفوض";

            } else {

                status.textContent = "حالة الطلب: قيد المراجعة";

            }

            card.appendChild(title);

            card.appendChild(owner);

            card.appendChild(type);

            card.appendChild(goal);

            card.appendChild(description);

            card.appendChild(status);

            if (currentStatus === "pending") {

                const approveButton = document.createElement("button");

                approveButton.textContent = "الموافقة على الحملة";

              approveButton.className = "btn approve-btn";

                const rejectButton = document.createElement("button");

                rejectButton.textContent = "رفض الحملة";

                rejectButton.className = "btn reject-btn";

                card.appendChild(approveButton);

                card.appendChild(rejectButton);

                approveButton.addEventListener("click", function() {

                    request.status = "approved";

                    const approvedCampaigns =

                        JSON.parse(localStorage.getItem("approvedCampaigns")) || [];

                    approvedCampaigns.push(request);

                    localStorage.setItem(

                        "approvedCampaigns",

                        JSON.stringify(approvedCampaigns)

                    );

                    localStorage.setItem(

                        "campaignRequests",

                        JSON.stringify(requests)

                    );

                    status.textContent = "حالة الطلب: تمت الموافقة";

                    approveButton.disabled = true;

                    rejectButton.disabled = true;

                    updateAdminSummary();

                });

                rejectButton.addEventListener("click", function() {

                    request.status = "rejected";


localStorage.setItem(

                        "campaignRequests",

                        JSON.stringify(requests)

                    );

                    status.textContent = "حالة الطلب: مرفوض";

                    approveButton.disabled = true;

                    rejectButton.disabled = true;

                    updateAdminSummary();

                });

            }

            campaignRequestsList.appendChild(card);

        });

    }

}


const campaignContainer = document.getElementById("campaignContainer");

if (campaignContainer) {

    const approvedCampaigns = JSON.parse(localStorage.getItem("approvedCampaigns")) || [];

    approvedCampaigns.forEach(function(campaign) {

        const card = document.createElement("div");

        card.className = "campaign-card";

        const info = document.createElement("div");

        info.className = "campaign-info";

        const title = document.createElement("h3");

        title.textContent = campaign.title;

        const description = document.createElement("p");

        description.textContent = campaign.description;

        const goal = document.createElement("p");

        goal.textContent = "المبلغ المطلوب: " + campaign.goal + " د.ل";


        const savedDonations = JSON.parse(localStorage.getItem("campaignDonations")) || {};

const raised = Number(savedDonations[campaign.title] || 0);

const percentage = Number(campaign.goal) > 0

    ? Math.min((raised / Number(campaign.goal)) * 100, 100)

    : 0;
    const progress = document.createElement("div");

progress.className = "campaign-progress";

const progressBar = document.createElement("div");

progressBar.className = "progress-bar";

const progressFill = document.createElement("div");

progressFill.className = "progress-fill";

progressFill.style.width = percentage + "%";

progressBar.appendChild(progressFill);

const raisedAmount = document.createElement("p");

raisedAmount.className = "raised-amount";

raisedAmount.textContent = "تم جمع " + raised + " د.ل من أصل " + campaign.goal + " د.ل";

const progressText = document.createElement("p");

progressText.className = "progress-text";

progressText.textContent = "اكتملت الحملة بنسبة " + Math.round(percentage) + "%";

progress.appendChild(progressBar);

progress.appendChild(raisedAmount);

progress.appendChild(progressText);

        const donateButton = document.createElement("a");
 donateButton.textContent = "ساهم الآن";
 donateButton.href = "donate.html?campaign=" + campaign.type + "&title=" + encodeURIComponent(campaign.title);
 donateButton.className = "btn";
        info.appendChild(title);
        info.appendChild(description);
        info.appendChild(goal);
        info.appendChild(progress);
        info.appendChild(donateButton);
        card.appendChild(info);

        campaignContainer.appendChild(card);

    });

}
const contactForm = document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const message = {

            name: document.getElementById("contactName").value,

            email: document.getElementById("contactEmail").value,

            message: document.getElementById("contactMessage").value

        };

        const messages = JSON.parse(localStorage.getItem("contactMessages")) || [];

        messages.push(message);

        localStorage.setItem("contactMessages", JSON.stringify(messages));

        alert("تم حفظ رسالتك بنجاح.");

        contactForm.reset();

    });

}
const contactMessagesList = document.getElementById("contactMessagesList");

if (contactMessagesList) {

    const messages = JSON.parse(localStorage.getItem("contactMessages")) || [];

    if (messages.length === 0) {

        contactMessagesList.textContent = "لا توجد رسائل حالياً.";

    } else {

        messages.forEach(function(message, index) {

            const card = document.createElement("div");

            card.className = "request-card";

            const name = document.createElement("h3");

            name.textContent = message.name;

            const email = document.createElement("p");

            email.textContent = "البريد الإلكتروني: " + message.email;

            const content = document.createElement("p");

            content.textContent = "الرسالة: " + message.message;

           card.appendChild(name);
card.appendChild(email);
card.appendChild(content);

const deleteButton = document.createElement("button");
deleteButton.textContent = "حذف الرسالة";
deleteButton.className = "contact-delete-btn";

deleteButton.addEventListener("click", function() {

messages.splice(index, 1);

localStorage.setItem("contactMessages", JSON.stringify(messages));

card.remove();
});

card.appendChild(deleteButton);

contactMessagesList.appendChild(card);

        });

    }

}
const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const name = document.getElementById("registerName").value;

        const email = document.getElementById("registerEmail").value;

        const password = document.getElementById("registerPassword").value;

        const user = {
    name: name,

    email: email,

    password: password

};

localStorage.setItem("userAccount", JSON.stringify(user));

alert("تم إنشاء الحساب بنجاح");

window.location.href = "login.html";

    });

}
const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const email = document.getElementById("loginEmail").value;

        const password = document.getElementById("loginPassword").value;

        const savedUser = JSON.parse(localStorage.getItem("userAccount"));

        if (savedUser && savedUser.email === email && savedUser.password === password) {

            alert("تم تسجيل الدخول بنجاح");

        } else {

            alert("البريد الإلكتروني أو كلمة المرور غير صحيحة");

        }

    });

}
const adminLoginForm = document.getElementById("adminLoginForm");

if (adminLoginForm) {

    adminLoginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const username = document.getElementById("adminUsername").value;

        const password = document.getElementById("adminPassword").value;

        if (username === "admin" && password === "12345") {
             localStorage.setItem("adminLoggedIn", "true");
            window.location.href = "admin.html";

        } else {

            document.getElementById("adminError").textContent =

                "اسم المستخدم أو كلمة المرور غير صحيحة";

        }

    });

}
if (window.location.pathname.endsWith("admin.html")) {

    const adminLoggedIn = localStorage.getItem("adminLoggedIn");

    if (adminLoggedIn !== "true") {

        window.location.href = "admin-login.html";

    }

}
const adminLogout = document.getElementById("adminLogout");

if (adminLogout) {

    adminLogout.addEventListener("click", function() {

        localStorage.removeItem("adminLoggedIn");

        window.location.href = "index.html";

    });

}