const API_URL = "http://localhost:5000/api";


// =====================================================
// DASHBOARD
// =====================================================

async function loadDashboard() {

    try {

        const response =
            await fetch(`${API_URL}/dashboard`);

        const data =
            await response.json();


        document.getElementById(
            "availableRooms"
        ).textContent =
            data.availableRooms;


        document.getElementById(
            "totalResidents"
        ).textContent =
            data.totalResidents;


        document.getElementById(
            "totalComplaints"
        ).textContent =
            data.totalComplaints;


        document.getElementById(
            "dashboardPending"
        ).textContent =
            `₹${data.pendingAmount.toLocaleString("en-IN")}`;


        document.getElementById(
            "availableHero"
        ).textContent =
            data.availableRooms;


        document.getElementById(
            "complaintHero"
        ).textContent =
            data.totalComplaints;


        document.getElementById(
            "residentHero"
        ).textContent =
            data.totalResidents;

    }

    catch (error) {

        console.error(
            "Dashboard error:",
            error
        );

    }

}


// =====================================================
// ROOMS
// =====================================================

async function loadRooms() {

    try {

        const response =
            await fetch(`${API_URL}/rooms`);

        const rooms =
            await response.json();


        const container =
            document.getElementById(
                "roomContainer"
            );


        container.innerHTML = "";


        rooms.forEach(room => {

            const card =
                document.createElement("div");


            card.className =
                "room-card";


            const statusClass =
                room.status === "Available"
                    ? "available"
                    : "occupied";


            card.innerHTML = `

                <div class="room-header">

                    <span class="room-number">
                        Room ${room.number}
                    </span>

                    <span class="room-status ${statusClass}">
                        ${room.status}
                    </span>

                </div>

                <p>
                    <strong>Type:</strong>
                    ${room.type}
                </p>

                <p>
                    <strong>Capacity:</strong>
                    ${room.capacity} person(s)
                </p>

            `;


            container.appendChild(card);

        });

    }

    catch (error) {

        console.error(
            "Room loading error:",
            error
        );

    }

}


// =====================================================
// RESIDENTS
// =====================================================

async function loadResidents() {

    try {

        const response =
            await fetch(`${API_URL}/residents`);


        const residents =
            await response.json();


        const container =
            document.getElementById(
                "residentContainer"
            );


        container.innerHTML = "";


        residents.forEach(resident => {

            const card =
                document.createElement("div");


            card.className =
                "resident-card";


            const firstLetter =
                resident.name
                    .charAt(0)
                    .toUpperCase();


            card.innerHTML = `

                <div class="resident-avatar">
                    ${firstLetter}
                </div>

                <div class="resident-details">

                    <h3>
                        ${resident.name}
                    </h3>

                    <p>
                        🛏️ Room ${resident.room}
                    </p>

                    <span>
                        Resident
                    </span>

                </div>

            `;


            container.appendChild(card);

        });

    }

    catch (error) {

        console.error(
            "Resident loading error:",
            error
        );

    }

}


// =====================================================
// PAYMENTS
// =====================================================

async function loadPayments() {

    try {

        const response =
            await fetch(
                `${API_URL}/payments`
            );


        const payments =
            await response.json();


        const container =
            document.getElementById(
                "paymentContainer"
            );


        container.innerHTML = "";


        let paidAmount = 0;

        let pendingAmount = 0;


        payments.forEach(payment => {

            if (payment.status === "Paid") {

                paidAmount += payment.amount;

            }

            else {

                pendingAmount += payment.amount;

            }

        });


        document.getElementById(
            "paidAmount"
        ).textContent =
            `₹${paidAmount.toLocaleString("en-IN")}`;


        document.getElementById(
            "pendingAmount"
        ).textContent =
            `₹${pendingAmount.toLocaleString("en-IN")}`;


        document.getElementById(
            "totalPayments"
        ).textContent =
            payments.length;


        payments.forEach(payment => {

            const card =
                document.createElement("div");


            card.className =
                "payment-card";


            const statusClass =
                payment.status === "Paid"
                    ? "payment-paid"
                    : "payment-pending";


            card.innerHTML = `

                <div class="payment-info">

                    <h3>
                        ${payment.resident}
                    </h3>

                    <p>
                        🛏️ Room ${payment.room}
                    </p>

                    <span class="payment-due">
                        Due: ${payment.dueDate}
                    </span>

                </div>


                <div class="payment-right">

                    <span class="payment-amount">
                        ₹${payment.amount.toLocaleString("en-IN")}
                    </span>

                    <button
                        class="payment-status ${statusClass}"
                        onclick="togglePaymentStatus(
                            ${payment.id},
                            '${payment.status}'
                        )">

                        ${payment.status}

                    </button>

                </div>

            `;


            container.appendChild(card);

        });

    }

    catch (error) {

        console.error(
            "Payment loading error:",
            error
        );

    }

}


// =====================================================
// TOGGLE PAYMENT STATUS
// =====================================================

async function togglePaymentStatus(
    id,
    currentStatus
) {

    const newStatus =
        currentStatus === "Paid"
            ? "Pending"
            : "Paid";


    try {

        const response =
            await fetch(
                `${API_URL}/payments/${id}`,
                {

                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            status: newStatus
                        })

                }
            );


        const data =
            await response.json();


        if (data.success) {

            await loadPayments();

            await loadDashboard();

        }

        else {

            alert(
                "Could not update payment."
            );

        }

    }

    catch (error) {

        console.error(error);

        alert(
            "Unable to connect to the server."
        );

    }

}


// =====================================================
// COMPLAINT SUBMISSION
// =====================================================

const complaintForm =
    document.getElementById(
        "complaintForm"
    );


complaintForm.addEventListener(
    "submit",
    async function (event) {

        event.preventDefault();


        const name =
            document
                .getElementById("name")
                .value
                .trim();


        const room =
            document
                .getElementById("room")
                .value
                .trim();


        const category =
            document
                .getElementById("category")
                .value;


        const complaint =
            document
                .getElementById("complaint")
                .value
                .trim();


        if (
            !name ||
            !room ||
            !category ||
            !complaint
        ) {

            alert(
                "Please fill in all fields."
            );

            return;

        }


        try {

            const response =
                await fetch(
                    `${API_URL}/complaints`,
                    {

                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body:
                            JSON.stringify({
                                name,
                                room,
                                category,
                                complaint
                            })

                    }
                );


            const data =
                await response.json();


            if (data.success) {

                alert(
                    "Complaint submitted successfully! 💗"
                );


                complaintForm.reset();


                await loadComplaints();

                await loadDashboard();

            }

            else {

                alert(
                    "Could not submit complaint."
                );

            }

        }

        catch (error) {

            console.error(error);

            alert(
                "Unable to connect to the server. " +
                "Make sure the backend is running."
            );

        }

    }
);


// =====================================================
// COMPLAINTS
// =====================================================

async function loadComplaints() {

    try {

        const response =
            await fetch(
                `${API_URL}/complaints`
            );


        const complaints =
            await response.json();


        const container =
            document.getElementById(
                "complaintList"
            );


        container.innerHTML = "";


        if (complaints.length === 0) {

            container.innerHTML = `

                <p class="loading">
                    No complaints have been
                    reported yet.
                </p>

            `;

            return;

        }


        complaints
            .slice()
            .reverse()
            .forEach(item => {

                const card =
                    document.createElement(
                        "div"
                    );


                card.className =
                    "complaint-card";


                card.innerHTML = `

                    <div class="complaint-main">

                        <h3>
                            ${item.category}
                        </h3>

                        <p>
                            ${item.complaint}
                        </p>

                        <p>

                            <strong>
                                Resident:
                            </strong>

                            ${item.name}

                            &nbsp; | &nbsp;

                            <strong>
                                Room:
                            </strong>

                            ${item.room}

                        </p>

                    </div>


                    <div class="complaint-meta">

                        <span class="badge">
                            ${item.status}
                        </span>

                        <small>
                            ${item.date}
                        </small>

                    </div>

                `;


                container.appendChild(card);

            });

    }

    catch (error) {

        console.error(
            "Complaint loading error:",
            error
        );

    }

}


// =====================================================
// NOTICES
// =====================================================

async function loadNotices() {

    try {

        const response =
            await fetch(
                `${API_URL}/notices`
            );


        const notices =
            await response.json();


        const container =
            document.getElementById(
                "noticeContainer"
            );


        container.innerHTML = "";


        notices.forEach(notice => {

            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "notice-card";


            card.innerHTML = `

                <h3>
                    ${notice.title}
                </h3>

                <p>
                    ${notice.message}
                </p>

                <span class="notice-date">
                    ${notice.date}
                </span>

            `;


            container.appendChild(card);

        });

    }

    catch (error) {

        console.error(
            "Notice loading error:",
            error
        );

    }

}


// =====================================================
// SCROLL TO COMPLAINT
// =====================================================

function scrollToComplaint() {

    document
        .getElementById("complaints")
        .scrollIntoView({
            behavior: "smooth"
        });

}


// =====================================================
// INITIAL LOAD
// =====================================================

loadDashboard();

loadRooms();

loadResidents();

loadPayments();

loadComplaints();

loadNotices();