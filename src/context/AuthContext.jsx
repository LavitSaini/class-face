import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";

import {
    getCurrentTeacher,
    loginTeacher,
} from "../services/authApi";


const AuthContext = createContext(null);


export const AuthProvider = ({ children }) => {

    const [teacher, setTeacher] = useState(null);

    const [token, setToken] = useState(
        () => localStorage.getItem("teacher_token")
    );

    const [loading, setLoading] = useState(true);


    // --------------------------------------------------------
    // Fetch currently authenticated teacher
    // --------------------------------------------------------

    useEffect(() => {

        const loadTeacher = async () => {

            if (!token) {
                setLoading(false);
                return;
            }

            try {

                const data =
                    await getCurrentTeacher(token);

                setTeacher(data);

            } catch (error) {

                console.error(
                    "Authentication failed:",
                    error
                );

                localStorage.removeItem(
                    "teacher_token"
                );

                setToken(null);
                setTeacher(null);

            } finally {

                setLoading(false);
            }
        };


        loadTeacher();

    }, [token]);


    // --------------------------------------------------------
    // Login
    // --------------------------------------------------------

    const login = async (
        email,
        password
    ) => {

        const data = await loginTeacher({
            email,
            password,
        });

        const accessToken =
            data.access_token;

        localStorage.setItem(
            "teacher_token",
            accessToken
        );

        setToken(accessToken);

        // Fetch teacher profile immediately
        const teacherData =
            await getCurrentTeacher(
                accessToken
            );

        setTeacher(teacherData);

        return teacherData;
    };


    // --------------------------------------------------------
    // Logout
    // --------------------------------------------------------

    const logout = () => {

        localStorage.removeItem(
            "teacher_token"
        );

        setToken(null);
        setTeacher(null);

        return true;
    };


    return (
        <AuthContext.Provider
            value={{
                teacher,
                token,
                loading,
                isAuthenticated: !!token && !!teacher,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};


export const useAuth = () => {

    const context = useContext(
        AuthContext
    );

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
};