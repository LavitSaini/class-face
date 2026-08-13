const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:8000";


// ========================================================
// Get Total Students
// ========================================================

export const getDashboardStudents = async () => {

    const token = localStorage.getItem("teacher_token");

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/students`,
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`,
                },
            }
        );


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data?.detail ||
                "Failed to fetch students"
            );
        }


        return data;

    } catch (error) {

        console.error(
            "Get dashboard students error:",
            error
        );

        throw error;
    }
};


// ========================================================
// Get Active Attendance Session
// ========================================================

export const getDashboardActiveSession = async () => {

    const token = localStorage.getItem("teacher_token");

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/attendance/sessions/active`,
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`,
                },
            }
        );


        /*
         * 404 means there is no active session.
         * This is NOT an application error.
         */

        if (response.status === 404) {

            return null;
        }


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data?.detail ||
                "Failed to fetch active session"
            );
        }


        return data;

    } catch (error) {

        console.error(
            "Get active session error:",
            error
        );

        throw error;
    }
};


// ========================================================
// Get Session History
// ========================================================

export const getDashboardSessionHistory = async () => {

    const token = localStorage.getItem("teacher_token");

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/attendance/sessions/history`,
            {
                method: "GET",

                headers: {
                    "Authorization": `Bearer ${token}`,
                },
            }
        );


        const data = await response.json();


        if (!response.ok) {

            throw new Error(
                data?.detail ||
                "Failed to fetch session history"
            );
        }


        return data;

    } catch (error) {

        console.error(
            "Get session history error:",
            error
        );

        throw error;
    }
};