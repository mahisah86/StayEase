const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();

const PORT = 5000;


// ===============================
// MIDDLEWARE
// ===============================

app.use(cors());

app.use(express.json());


// ===============================
// DATABASE FILE
// ===============================

const dataFile =
    path.join(__dirname, "data.json");


function readData() {

    const file =
        fs.readFileSync(
            dataFile,
            "utf8"
        );

    return JSON.parse(file);
}


function saveData(data) {

    fs.writeFileSync(

        dataFile,

        JSON.stringify(
            data,
            null,
            2
        )

    );

}


// ===============================
// HOME
// ===============================

app.get("/", (req, res) => {

    res.json({

        message:
            "StayEase Backend is Running!"

    });

});


// ===============================
// DASHBOARD
// ===============================

app.get(
    "/api/dashboard",
    (req, res) => {

        const data =
            readData();


        const availableRooms =
            data.rooms.filter(
                room =>
                    room.status === "Available"
            ).length;


        const paidAmount =
            data.payments
                .filter(
                    payment =>
                        payment.status === "Paid"
                )
                .reduce(
                    (total, payment) =>
                        total + payment.amount,
                    0
                );


        const pendingAmount =
            data.payments
                .filter(
                    payment =>
                        payment.status === "Pending"
                )
                .reduce(
                    (total, payment) =>
                        total + payment.amount,
                    0
                );


        res.json({

            availableRooms,

            totalResidents:
                data.residents.length,

            totalComplaints:
                data.complaints.length,

            totalNotices:
                data.notices.length,

            paidAmount,

            pendingAmount,

            totalPayments:
                data.payments.length

        });

    }
);


// ===============================
// ROOMS
// ===============================

app.get(
    "/api/rooms",
    (req, res) => {

        const data =
            readData();

        res.json(data.rooms);

    }
);


// ===============================
// RESIDENTS
// ===============================

app.get(
    "/api/residents",
    (req, res) => {

        const data =
            readData();

        res.json(
            data.residents
        );

    }
);


// ===============================
// COMPLAINTS - GET
// ===============================

app.get(
    "/api/complaints",
    (req, res) => {

        const data =
            readData();

        res.json(
            data.complaints
        );

    }
);


// ===============================
// COMPLAINTS - POST
// ===============================

app.post(
    "/api/complaints",
    (req, res) => {

        const {
            name,
            room,
            category,
            complaint
        } = req.body;


        if (
            !name ||
            !room ||
            !category ||
            !complaint
        ) {

            return res
                .status(400)
                .json({

                    success: false,

                    message:
                        "All fields are required."

                });

        }


        const data =
            readData();


        const newComplaint = {

            id:
                Date.now(),

            name,

            room,

            category,

            complaint,

            status:
                "Pending",

            date:
                new Date()
                    .toLocaleDateString(
                        "en-IN"
                    )

        };


        data.complaints.push(
            newComplaint
        );


        saveData(data);


        console.log(
            "New complaint:",
            newComplaint
        );


        res
            .status(201)
            .json({

                success: true,

                message:
                    "Complaint submitted successfully.",

                complaint:
                    newComplaint

            });

    }
);


// ===============================
// NOTICES
// ===============================

app.get(
    "/api/notices",
    (req, res) => {

        const data =
            readData();

        res.json(
            data.notices
        );

    }
);


// ===============================
// PAYMENTS - GET
// ===============================

app.get(
    "/api/payments",
    (req, res) => {

        const data =
            readData();

        res.json(
            data.payments
        );

    }
);


// ===============================
// PAYMENTS - UPDATE STATUS
// ===============================

app.put(
    "/api/payments/:id",
    (req, res) => {

        const {
            status
        } = req.body;


        if (
            status !== "Paid" &&
            status !== "Pending"
        ) {

            return res
                .status(400)
                .json({

                    success: false,

                    message:
                        "Invalid payment status."

                });

        }


        const data =
            readData();


        const payment =
            data.payments.find(
                item =>
                    item.id ===
                    Number(req.params.id)
            );


        if (!payment) {

            return res
                .status(404)
                .json({

                    success: false,

                    message:
                        "Payment not found."

                });

        }


        payment.status =
            status;


        saveData(data);


        res.json({

            success: true,

            message:
                "Payment status updated.",

            payment

        });

    }
);


// ===============================
// 404
// ===============================

app.use(
    (req, res) => {

        res
            .status(404)
            .json({

                message:
                    "API route not found."

            });

    }
);


// ===============================
// START SERVER
// ===============================

app.listen(
    PORT,
    () => {

        console.log(
            `StayEase server running at http://localhost:${PORT}`
        );

    }
);