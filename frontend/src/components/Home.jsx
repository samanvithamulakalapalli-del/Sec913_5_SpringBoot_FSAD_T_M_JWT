import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Home.css';
import { apibaseurl, imgurl } from '../lib';
import ProgressBar from './ProgressBar';

const Home = () => {
    const navigate = useNavigate();
    const [fullname] = useState(() => localStorage.getItem("fullname") || "");
    const [userId] = useState(() => localStorage.getItem("userId") || "");
    const [loginEmail] = useState(() => localStorage.getItem("username") || "");
    const [loginRole] = useState(() => localStorage.getItem("role") || "");
    const [selectedMenu, setSelectedMenu] = useState("Dashboard");
    const [role, setRole] = useState("");
    const [menu, setMenu] = useState("");
    const [menuList, setMenuList] = useState([]);
    const [allMenus, setAllMenus] = useState([]);
    const [isProgress] = useState(false);
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [task, setTask] = useState("");
    const [description, setDescription] = useState("");
    const [assignedUser, setAssignedUser] = useState("");
    const [assignedTask, setAssignedTask] = useState("");
    const [assignedTasks, setAssignedTasks] = useState([]);
    const [selectedRole, setSelectedRole] = useState("");
    const [selectedMenuIds, setSelectedMenuIds] = useState([]);
    const [dueDate, setDueDate] = useState("");
    const [assignmentHour, setAssignmentHour] = useState("");
    const [assignmentMinute, setAssignmentMinute] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isLightMode, setIsLightMode] = useState(false);
    const [searchText, setSearchText] = useState("");
    const [currentTime, setCurrentTime] = useState(new Date());
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const [draggedWidget, setDraggedWidget] = useState(null);
    const [widgetOrder, setWidgetOrder] = useState(["chart", "progress", "calendar", "activity"]);
    const [jwtForm, setJwtForm] = useState({
        username: "Yojitha",
        email: "yojithasomisetty7@gmail.com",
        role: "Manager"
    });
    const [generatedToken, setGeneratedToken] = useState("");
    const [tokenToValidate, setTokenToValidate] = useState("");
    const [jwtValidation, setJwtValidation] = useState(null);
    const [jwtError, setJwtError] = useState("");
    const chartRef = useRef(null);
    const chartInstanceRef = useRef(null);

    const logout = () => {
        localStorage.clear();
        navigate('/');
    };

    async function loadUsers() {
        try {
            const response = await fetch(`${apibaseurl}/authservice/listusers`);
            const data = await response.json();
            setUsers(data);
        } catch (error) {
            console.log(error);
        }
    }

    async function loadTasks() {
        try {
            const response = await fetch(`${apibaseurl}/tasks/list`);
            const data = await response.json();
            setTasks(Array.isArray(data) ? data : []);
            setAssignedTasks(Array.isArray(data) ? data.filter((item) => item.assignedUser) : []);
        } catch (error) {
            console.log(error);
            setTasks([]);
            setAssignedTasks([]);
        }
    }

    async function loadRoles() {
        try {
            const response = await fetch(`${apibaseurl}/authservice/roles`);
            const data = await response.json();
            setRoles(Array.isArray(data) ? data : []);
        } catch (error) {
            console.log(error);
            setRoles([]);
        }
    }

    async function loadMenus() {
        try {
            if(Number(loginRole) === 1){
                setMenuList([]);
                setSelectedMenu("My Task");
                return;
            }

            const role = localStorage.getItem("role");
            const url = role ? `${apibaseurl}/authservice/menus?role=${role}` : `${apibaseurl}/authservice/menus`;
            const response = await fetch(url);
            const data = await response.json();
            const menus = Array.isArray(data) ? data : [];
            setMenuList(menus);
            if(menus.length > 0){
                setSelectedMenu(menus[0].menu);
            }
        } catch (error) {
            console.log(error);
            setMenuList([]);
        }
    }

    async function loadAllMenus() {
        try {
            const response = await fetch(`${apibaseurl}/authservice/menus`);
            const data = await response.json();
            setAllMenus(Array.isArray(data) ? data : []);
        } catch (error) {
            console.log(error);
            setAllMenus([]);
        }
    }

    useEffect(() => {
        Promise.resolve().then(() => {
            loadUsers();
            loadRoles();
            loadTasks();
            loadMenus();
            loadAllMenus();
        });
        window.AOS?.init({ duration: 700, easing: "ease-out-cubic", once: true });
        // Run once on dashboard load; these helpers intentionally refresh local state.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if(selectedMenu !== "Dashboard" || !chartRef.current || !window.Chart){
            return;
        }

        chartInstanceRef.current?.destroy();
        const completed = tasks.filter((item) => String(item.status || "Unassigned").toLowerCase() === "completed").length;
        const pending = Math.max(tasks.length - completed, 0);
        chartInstanceRef.current = new window.Chart(chartRef.current, {
            type: "doughnut",
            data: {
                labels: ["Completed", "Pending"],
                datasets: [{
                    data: [completed, pending],
                    backgroundColor: ["#3ee6a8", "#ffcf5c"],
                    borderWidth: 0
                }]
            },
            options: {
                cutout: "68%",
                plugins: {
                    legend: {
                        labels: { color: isLightMode ? "#172033" : "#ffffff", font: { weight: "700" } }
                    }
                }
            }
        });

        return () => chartInstanceRef.current?.destroy();
    }, [selectedMenu, tasks, isLightMode]);

    const getRoleName = (roleId) => {
        if(Number(roleId) === 4) return "TaskManager";
        if(Number(roleId) === 3) return "Admin";
        if(Number(roleId) === 2) return "Manager";
        return "User";
    };

    const formatTaskTime = (item) => item.dueTime ?? item.time ?? "-";

    const getTaskStatus = (item) => item.status || "Unassigned";

    const isTaskCompleted = (item) => getTaskStatus(item).toLowerCase() === "completed";

    const getTaskUserName = (item) => item.assignedUser ?? item.user ?? item.fullname ?? item.username ?? "Unassigned";

    const getMenuIcon = (menuName) => {
        const icons = {
            Dashboard: "fa-house",
            Home: "fa-house",
            Roles: "fa-user-shield",
            "Task Manager": "fa-list-check",
            "User Manager": "fa-users-gear",
            "JWT Demo": "fa-key",
            "My Task": "fa-clipboard-check",
            "Completed Tasks": "fa-circle-check",
            "My Profile": "fa-id-badge",
            Notifications: "fa-bell",
            Logout: "fa-right-from-bracket"
        };
        return icons[menuName] || "fa-layer-group";
    };

    const totalUsers = users.length;
    const completedTaskCount = tasks.filter(isTaskCompleted).length;
    const pendingTaskCount = Math.max(tasks.length - completedTaskCount, 0);
    const activeManagers = users.filter((user) => Number(user.role) === 2 && Number(user.status) === 1).length;
    const taskCompletionPercent = tasks.length ? Math.round((completedTaskCount / tasks.length) * 100) : 0;
    const taskTemplates = tasks.filter((item) => !item.assignedUser);
    const assignableTasks = taskTemplates.length > 0 ? taskTemplates : tasks;
    const filteredTasks = tasks.filter((item) => (
        searchText.trim() === ""
        || String(item.task || "").toLowerCase().includes(searchText.toLowerCase())
        || String(item.assignedUser || "").toLowerCase().includes(searchText.toLowerCase())
    ));
    const recentActivities = filteredTasks.slice(0, 5);
    const lastLogin = localStorage.getItem("lastLogin") || "First login";
    const today = new Date();
    const calendarDays = Array.from({ length: 7 }, (_, index) => {
        const date = new Date(today);
        date.setDate(today.getDate() + index);
        return date;
    });
    const dailyQuotes = [
        "Small progress, shipped daily, becomes serious momentum.",
        "Clarity first. Speed follows.",
        "A clean dashboard is a calm team.",
        "Finish the next useful thing.",
        "Systems win when people can see the work."
    ];
    const dailyQuote = dailyQuotes[today.getDate() % dailyQuotes.length];

    const handleWidgetDrop = (targetWidget) => {
        if(!draggedWidget || draggedWidget === targetWidget){
            setDraggedWidget(null);
            return;
        }

        setWidgetOrder((current) => {
            const next = current.filter((widget) => widget !== draggedWidget);
            const targetIndex = next.indexOf(targetWidget);
            next.splice(targetIndex, 0, draggedWidget);
            return next;
        });
        setDraggedWidget(null);
    };

    const roleOptions = Array.from(
        new Set([
            ...roles.map((item) => item.rolename).filter(Boolean),
            ...users.map((user) => getRoleName(user.role))
        ])
    );

    const defaultMenus = [
        { mid: 1, menu: "Dashboard", icon: "dashboard.png" },
        { mid: 2, menu: "My Task", icon: "mytask.png" },
        { mid: 3, menu: "Task Manager", icon: "taskmanager.png" },
        { mid: 4, menu: "User Manager", icon: "usermanager.png" },
        { mid: 10, menu: "JWT Demo", icon: "padlock.png" },
        { mid: 7, menu: "Completed Tasks", icon: "mytask.png" },
        { mid: 5, menu: "My Profile", icon: "myprofile.png" },
        { mid: 8, menu: "Notifications", icon: "mytask.png" },
        { mid: 6, menu: "Roles", icon: "usermanager.png" },
        { mid: 9, menu: "Logout", icon: "shutdown.png" }
    ];

    const restrictedMenus = [
        { mid: 2, menu: "My Task", icon: "mytask.png" },
        { mid: 10, menu: "JWT Demo", icon: "padlock.png" },
        { mid: 7, menu: "Completed Tasks", icon: "mytask.png" },
        { mid: 5, menu: "My Profile", icon: "myprofile.png" },
        { mid: 8, menu: "Notifications", icon: "mytask.png" },
        { mid: 9, menu: "Logout", icon: "shutdown.png" }
    ];

    const isRestrictedRole = Number(loginRole) === 1 || Number(loginRole) === 2;

    const getMenuKey = (item) => item.mid ?? item.id ?? item.menu;

    const managerMenus = [
        { mid: 1, menu: "Dashboard", icon: "dashboard.png" },
        { mid: 2, menu: "My Task", icon: "mytask.png" },
        { mid: 3, menu: "Task Manager", icon: "taskmanager.png" },
        { mid: 10, menu: "JWT Demo", icon: "padlock.png" },
        { mid: 7, menu: "Completed Tasks", icon: "mytask.png" },
        { mid: 5, menu: "My Profile", icon: "myprofile.png" },
        { mid: 8, menu: "Notifications", icon: "mytask.png" },
        { mid: 9, menu: "Logout", icon: "shutdown.png" }
    ];

    const menuSource = Number(loginRole) === 1 ? restrictedMenus : Number(loginRole) === 2 ? managerMenus : [...menuList, ...defaultMenus];

    const visibleMenus = menuSource.reduce((items, item) => {
        if(items.some((existing) => existing.menu === item.menu)){
            return items;
        }

        const defaultMenu = defaultMenus.find((menuItem) => menuItem.menu === item.menu);
        return [...items, { ...item, icon: item.icon || defaultMenu?.icon || "dashboard.png" }];
    }, []);

    const permissionMenus = [...(allMenus.length > 0 ? allMenus : defaultMenus), ...defaultMenus].reduce((items, item) => {
        if(items.some((existing) => existing.menu === item.menu)){
            return items;
        }

        const defaultMenu = defaultMenus.find((menuItem) => menuItem.menu === item.menu);
        return [...items, { ...item, icon: item.icon || defaultMenu?.icon || "dashboard.png" }];
    }, []);

    const toggleMenuSelection = (menuKey) => {
        setSelectedMenuIds((current) => (
            current.includes(menuKey)
                ? current.filter((id) => id !== menuKey)
                : [...current, menuKey]
        ));
    };

    const handleJwtField = (event) => {
        const { name, value } = event.target;
        setJwtForm((current) => ({ ...current, [name]: value }));
    };

    const generateJwtToken = async () => {
        setJwtError("");
        setJwtValidation(null);

        try {
            const response = await fetch(`${apibaseurl}/jwtservice/generate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(jwtForm)
            });
            const data = await response.json();

            if(data.code === 200){
                setGeneratedToken(data.token);
                setTokenToValidate(data.token);
            }
            else{
                setJwtError(data.message || "Unable to generate JWT");
            }
        }
        catch(error) {
            console.log(error);
            setJwtError("Backend Error: unable to generate JWT token");
        }
    };

    const validateJwtToken = async (token = tokenToValidate) => {
        setJwtError("");
        setJwtValidation(null);

        try {
            const response = await fetch(`${apibaseurl}/jwtservice/validate`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ token })
            });
            const data = await response.json();

            if(data.code === 200){
                setJwtValidation({
                    username: data.username,
                    email: data.email,
                    role: data.role,
                    message: data.message
                });
            }
            else{
                setJwtError(data.message || "Invalid token");
            }
        }
        catch(error) {
            console.log(error);
            setJwtError("Backend Error: unable to validate JWT token");
        }
    };

    const testModifiedToken = () => {
        const sourceToken = tokenToValidate || generatedToken;
        if(!sourceToken){
            setJwtError("Generate a JWT first, then test a modified token");
            return;
        }

        const modifiedToken = `${sourceToken.slice(0, -1)}${sourceToken.slice(-1) === "A" ? "B" : "A"}`;
        setTokenToValidate(modifiedToken);
        validateJwtToken(modifiedToken);
    };

    const renderContent = () => {
        if(selectedMenu === "Dashboard"){
            const statCards = [
                { label: "Total Users", value: totalUsers, icon: "fa-users", tone: "blue" },
                { label: "Pending Tasks", value: pendingTaskCount, icon: "fa-hourglass-half", tone: "amber" },
                { label: "Completed Tasks", value: completedTaskCount, icon: "fa-circle-check", tone: "green" },
                { label: "Active Managers", value: activeManagers, icon: "fa-user-tie", tone: "pink" }
            ];
            const dashboardWidgets = {
                chart: (
                    <section className='glass-panel chart-panel os-widget' draggable onDragStart={() => setDraggedWidget("chart")} onDragOver={(e) => e.preventDefault()} onDrop={() => handleWidgetDrop("chart")} data-aos='fade-up'>
                        <div className='widget-title'>
                            <h3>Task Progress</h3>
                            <span>{taskCompletionPercent}% complete</span>
                        </div>
                        <canvas ref={chartRef} aria-label='Task progress chart'></canvas>
                    </section>
                ),
                progress: (
                    <section className='glass-panel progress-panel os-widget' draggable onDragStart={() => setDraggedWidget("progress")} onDragOver={(e) => e.preventDefault()} onDrop={() => handleWidgetDrop("progress")} data-aos='fade-up'>
                        <div className='widget-title'>
                            <h3>Workload</h3>
                            <span>{filteredTasks.length} visible</span>
                        </div>
                        {filteredTasks.slice(0, 4).map((item) => (
                            <div className='task-progress-row' key={item.id}>
                                <div>
                                    <span>{item.task}</span>
                                    <small>{getTaskUserName(item)}</small>
                                </div>
                                <div className='task-progress-track'>
                                    <span style={{ width: isTaskCompleted(item) ? "100%" : "48%" }}></span>
                                </div>
                            </div>
                        ))}
                    </section>
                ),
                calendar: (
                    <section className='glass-panel calendar-panel os-widget' draggable onDragStart={() => setDraggedWidget("calendar")} onDragOver={(e) => e.preventDefault()} onDrop={() => handleWidgetDrop("calendar")} data-aos='fade-up'>
                        <div className='widget-title'>
                            <h3>Mini Calendar</h3>
                            <span>{today.toLocaleString(undefined, { month: "long" })}</span>
                        </div>
                        <div className='calendar-strip'>
                            {calendarDays.map((date) => (
                                <div className={date.toDateString() === today.toDateString() ? "today" : ""} key={date.toDateString()}>
                                    <span>{date.toLocaleDateString(undefined, { weekday: "short" })}</span>
                                    <strong>{date.getDate()}</strong>
                                </div>
                            ))}
                        </div>
                    </section>
                ),
                activity: (
                    <section className='glass-panel activity-panel os-widget' draggable onDragStart={() => setDraggedWidget("activity")} onDragOver={(e) => e.preventDefault()} onDrop={() => handleWidgetDrop("activity")} data-aos='fade-up'>
                        <div className='widget-title'>
                            <h3>Recent Activity</h3>
                            <span>Live task feed</span>
                        </div>
                        {recentActivities.length === 0 ? (
                            <div className='empty-widget'>No recent activity</div>
                        ) : recentActivities.map((item) => (
                            <div className='activity-item' key={item.id}>
                                <i className={`fa-solid ${isTaskCompleted(item) ? "fa-circle-check" : "fa-clock"}`}></i>
                                <div>
                                    <strong>{item.task}</strong>
                                    <span>{getTaskStatus(item)} by {getTaskUserName(item)}</span>
                                </div>
                            </div>
                        ))}
                    </section>
                )
            };

            return (
                <div className='dashboard-page'>
                    <div className='dashboard-hero glass-panel' data-aos='fade-up'>
                        <div>
                            <p>{new Date().toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</p>
                            <h2>Welcome back, {fullname || "User"}</h2>
                            <span>Last login: {lastLogin}</span>
                        </div>
                        <div className='profile-chip'>
                            <div className='avatar-badge'>{(fullname || "U").slice(0, 1).toUpperCase()}</div>
                            <div>
                                <strong>{getRoleName(loginRole)}</strong>
                                <span><i className='fa-solid fa-circle'></i> Online</span>
                            </div>
                        </div>
                    </div>

                    <div className='os-top-widgets'>
                        <section className='glass-panel live-widget'>
                            <i className='fa-solid fa-cloud-sun'></i>
                            <div>
                                <strong>{currentTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</strong>
                                <span>Weather ready · Local workspace</span>
                            </div>
                        </section>
                        <section className='glass-panel quote-widget'>
                            <i className='fa-solid fa-quote-left'></i>
                            <div>
                                <strong>Daily Focus</strong>
                                <span>{dailyQuote}</span>
                            </div>
                        </section>
                    </div>

                    <div className='dashboard-search glass-panel' data-aos='fade-up'>
                        <i className='fa-solid fa-magnifying-glass'></i>
                        <input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder='Search tasks or users' />
                    </div>

                    <div className='dashboard-stats'>
                        {statCards.map((card) => (
                            <section className={`dashboard-stat glass-panel ${card.tone}`} key={card.label} data-aos='zoom-in'>
                                <i className={`fa-solid ${card.icon}`}></i>
                                <div>
                                    <strong>{card.value}</strong>
                                    <span>{card.label}</span>
                                </div>
                            </section>
                        ))}
                    </div>

                    <div className='dashboard-grid'>
                        {widgetOrder.map((widget) => dashboardWidgets[widget])}
                    </div>
                </div>
            );
        }

        if(selectedMenu === "Notifications"){
            return (
                <div className='content-panel notifications-page'>
                    <div className='content-title'>
                        <h2>Notifications</h2>
                        <span>{pendingTaskCount} pending</span>
                    </div>
                    <div className='notification-list'>
                        <div className='notification-card glass-panel'>
                            <i className='fa-solid fa-bell'></i>
                            <div>
                                <strong>{pendingTaskCount} tasks need attention</strong>
                                <span>Review pending work in Task Manager or My Task.</span>
                            </div>
                        </div>
                        <div className='notification-card glass-panel'>
                            <i className='fa-solid fa-circle-check'></i>
                            <div>
                                <strong>{completedTaskCount} tasks completed</strong>
                                <span>Open Completed Tasks to inspect who finished each task.</span>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        if(selectedMenu === "JWT Demo"){
            return (
                <div className='content-panel jwt-demo-panel'>
                    <div className='content-title'>
                        <div>
                            <h2>JWT Generation & Validation</h2>
                            <span>Spring Boot + React</span>
                        </div>
                    </div>

                    <div className='jwt-demo-grid'>
                        <section className='jwt-card'>
                            <div className='jwt-card-title'>
                                <i className='fa-solid fa-key'></i>
                                <h3>Generate Token</h3>
                            </div>
                            <div className='jwt-input-row'>
                                <input name='username' value={jwtForm.username} onChange={handleJwtField} placeholder='Username' />
                                <input name='email' value={jwtForm.email} onChange={handleJwtField} placeholder='Email' />
                                <input name='role' value={jwtForm.role} onChange={handleJwtField} placeholder='Role' />
                                <button onClick={generateJwtToken}>Generate JWT</button>
                            </div>
                            <label>Generated Token</label>
                            <textarea value={generatedToken} readOnly placeholder='Generated JWT token will appear here'></textarea>
                        </section>

                        <section className='jwt-card'>
                            <div className='jwt-card-title'>
                                <i className='fa-solid fa-shield-halved'></i>
                                <h3>Validate Token</h3>
                            </div>
                            <label>JWT Token</label>
                            <textarea value={tokenToValidate} onChange={(e) => setTokenToValidate(e.target.value)} placeholder='Paste JWT token to validate'></textarea>
                            <div className='jwt-actions'>
                                <button onClick={() => validateJwtToken()}>Validate JWT</button>
                                <button className='danger' onClick={testModifiedToken}>Test Modified Token</button>
                            </div>
                        </section>
                    </div>

                    {jwtValidation && (
                        <section className='jwt-result valid'>
                            <h3>Valid Token</h3>
                            <p>{jwtValidation.message}</p>
                            <div className='jwt-claims'>
                                <div>
                                    <span>Username</span>
                                    <strong>{jwtValidation.username}</strong>
                                </div>
                                <div>
                                    <span>Email</span>
                                    <strong>{jwtValidation.email}</strong>
                                </div>
                                <div>
                                    <span>Role</span>
                                    <strong>{jwtValidation.role}</strong>
                                </div>
                            </div>
                        </section>
                    )}

                    {jwtError && (
                        <section className='jwt-result invalid'>
                            <h3>Invalid Token</h3>
                            <p>{jwtError}</p>
                        </section>
                    )}
                </div>
            );
        }

        if(selectedMenu === "User Manager"){
            return (
                <div className='content-panel'>
                    <div className='content-title'>
                        <h2>User Manager</h2>
                        <span>{users.length} users</span>
                    </div>
                    <div className='table-wrap'>
                        <table className='users-table'>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Full Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                    <th>Remove</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className='empty-cell'>No users found</td>
                                    </tr>
                                ) : users.map((user) => (
                                    <tr key={user.id}>
                                        <td>{user.id}</td>
                                        <td>{user.fullname}</td>
                                        <td>{user.email}</td>
                                        <td>{user.phone}</td>
                                        <td>{getRoleName(user.role)}</td>
                                        <td>{Number(user.status) === 1 ? "Active" : "Inactive"}</td>
                                        <td>
                                            <button className='delete-btn' onClick={() => deleteUser(user.id)}>
                                                X
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        }

        if(selectedMenu === "My Task"){
            const myTasks = tasks.filter((item) => (
                (userId && String(item.assignedUserId || "") === String(userId))
                || (fullname && String(item.assignedUser || "").toLowerCase() === String(fullname).toLowerCase())
            ));

            return (
                <div className='content-panel my-task-panel'>
                    <div className='content-title'>
                        <h2>My Task</h2>
                        <span>{myTasks.length} assigned</span>
                    </div>
                    <div className='task-cards-grid'>
                        {myTasks.length === 0 ? (
                            <div className='empty-task-card'>No task assigned to you yet</div>
                        ) : myTasks.map((item) => (
                            <article className={`task-card ${isTaskCompleted(item) ? "completed" : ""}`} key={item.id}>
                                <div className='task-card-top'>
                                    <span className={`status-pill ${isTaskCompleted(item) ? "completed" : "pending"}`}>
                                        {getTaskStatus(item)}
                                    </span>
                                    <span>{item.dueDate || "No due date"} - {formatTaskTime(item)}</span>
                                </div>
                                <h3>{item.task}</h3>
                                <p>{item.desc ?? item.description}</p>
                                <button
                                    className='complete-btn'
                                    disabled={isTaskCompleted(item)}
                                    onClick={() => completeTask(item.id)}
                                >
                                    {isTaskCompleted(item) ? "Completed" : "Mark Completed"}
                                </button>
                            </article>
                        ))}
                    </div>
                </div>
            );
        }

        if(selectedMenu === "Completed Tasks"){
            const completedTasks = tasks.filter((item) => (
                isTaskCompleted(item)
                && (
                    !isRestrictedRole
                    || (userId && String(item.assignedUserId || "") === String(userId))
                    || (fullname && String(item.assignedUser || "").toLowerCase() === String(fullname).toLowerCase())
                )
            ));

            return (
                <div className='content-panel my-task-panel'>
                    <div className='content-title'>
                        <h2>Completed Tasks</h2>
                        <span>{completedTasks.length} completed</span>
                    </div>
                    <div className='task-cards-grid'>
                        {completedTasks.length === 0 ? (
                            <div className='empty-task-card'>No completed tasks yet</div>
                        ) : completedTasks.map((item) => (
                            <article className='task-card completed' key={item.id}>
                                <div className='task-card-top'>
                                    <span className='status-pill completed'>Completed</span>
                                    <span>{item.dueDate || "No due date"} - {formatTaskTime(item)}</span>
                                </div>
                                <h3>{item.task}</h3>
                                <span className='completed-by'>Completed by {getTaskUserName(item)}</span>
                                <p>{item.desc ?? item.description}</p>
                            </article>
                        ))}
                    </div>
                </div>
            );
        }

        if(selectedMenu === "My Profile"){
            return (
                <div className='content-panel profile-panel'>
                    <div className='content-title'>
                        <h2>My Profile</h2>
                        <span>{getRoleName(loginRole)}</span>
                    </div>
                    <div className='profile-grid'>
                        <section className='profile-card'>
                            <span>Name</span>
                            <strong>{fullname || "-"}</strong>
                        </section>
                        <section className='profile-card'>
                            <span>Email</span>
                            <strong>{loginEmail || "-"}</strong>
                        </section>
                        <section className='profile-card'>
                            <span>Role</span>
                            <strong>{getRoleName(loginRole)}</strong>
                        </section>
                    </div>
                    <div className='password-panel'>
                        <h3>Change Password</h3>
                        <div className='inline-form'>
                            <input
                                type="password"
                                placeholder="New password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                            <button onClick={updatePassword}>Update Password</button>
                        </div>
                    </div>
                </div>
            );
        }

        if(selectedMenu === "Task Manager"){
            const currentAssignedTasks = assignedTasks.filter((item) => !isTaskCompleted(item));

            return (
                <div className='content-panel task-manager-panel'>
                    <div className='content-title task-manager-title'>
                        <h2>Task Manager</h2>
                    </div>
                    <div className='task-form'>
                        <input
                            type="text"
                            placeholder="Task Name"
                            value={task}
                            onChange={(e) => setTask(e.target.value)}
                        />
                        <input
                            type="text"
                            placeholder="Task Description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                        <button onClick={addTask}>Add</button>
                    </div>

                    <div className='table-wrap assignment-table-wrap'>
                        <table className='users-table assignment-table'>
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Task</th>
                                    <th>Date</th>
                                    <th>HH</th>
                                    <th>MM</th>
                                    <th>Add</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>
                                        <select value={assignedUser} onChange={(e) => setAssignedUser(e.target.value)}>
                                            <option value="">Select User</option>
                                            {users.map((user) => (
                                                <option key={user.id} value={user.id}>{user.fullname}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td>
                                        <select value={assignedTask} onChange={(e) => setAssignedTask(e.target.value)}>
                                            <option value="">Select Task</option>
                                            {assignableTasks.map((item) => (
                                                <option key={item.id} value={item.id}>{item.task}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td>
                                        <input
                                            type="date"
                                            value={dueDate}
                                            onChange={(e) => setDueDate(e.target.value)}
                                            aria-label="Assignment date"
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="number"
                                            placeholder="HH"
                                            min="0"
                                            max="23"
                                            value={assignmentHour}
                                            onChange={(e) => setAssignmentHour(e.target.value)}
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="number"
                                            placeholder="MM"
                                            min="0"
                                            max="59"
                                            value={assignmentMinute}
                                            onChange={(e) => setAssignmentMinute(e.target.value)}
                                        />
                                    </td>
                                    <td>
                                        <button onClick={addAssignedTask}>Add</button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div className='table-wrap assigned-tasks-wrap'>
                        <table className='users-table assigned-tasks-table'>
                            <thead>
                                <tr>
                                    <th>S.No</th>
                                    <th>User</th>
                                    <th>Task</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {currentAssignedTasks.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className='empty-cell'>No assigned tasks found</td>
                                    </tr>
                                ) : currentAssignedTasks.map((item, index) => (
                                    <tr key={item.id}>
                                        <td>{index + 1}</td>
                                        <td>{item.assignedUser}</td>
                                        <td>{item.task}</td>
                                        <td>{item.dueDate}</td>
                                        <td>{formatTaskTime(item)}</td>
                                        <td>
                                            <span className={`status-pill ${isTaskCompleted(item) ? "completed" : "pending"}`}>
                                                {getTaskStatus(item)}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className='table-wrap'>
                        <table className='users-table'>
                            <thead>
                                <tr>
                                    <th>S.No</th>
                                    <th>User</th>
                                    <th>Task</th>
                                    <th>Task Description</th>
                                    <th>Status</th>
                                    <th>Delete</th>
                                </tr>
                            </thead>
                            <tbody>
                                {tasks.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className='empty-cell'>No tasks found</td>
                                    </tr>
                                ) : tasks.map((item, index) => (
                                    <tr key={item.id}>
                                        <td>{index + 1}</td>
                                        <td>{item.assignedUser ?? item.user ?? item.fullname ?? item.username ?? "-"}</td>
                                        <td>{item.task}</td>
                                        <td>{item.desc ?? item.description}</td>
                                        <td>
                                            <span className={`status-pill ${isTaskCompleted(item) ? "completed" : "pending"}`}>
                                                {getTaskStatus(item)}
                                            </span>
                                        </td>
                                        <td>
                                            <button className='delete-btn' onClick={() => deleteTask(item.id)}>
                                                X
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        }

        if(selectedMenu === "Roles"){
            return (
                <div className='roles-page'>
                    <div className='page-kicker'>Roles</div>

                    <section className='roles-hero'>
                        <div>
                            <p>Access Control</p>
                            <h2>Roles</h2>
                        </div>
                        <div className='stats-row'>
                            <div className='stat-card'>
                                <strong>{Math.max(roleOptions.length, 6)}</strong>
                                <span>Roles</span>
                            </div>
                            <div className='stat-card'>
                                <strong>{visibleMenus.length}</strong>
                                <span>Menus</span>
                            </div>
                        </div>
                    </section>

                    <div className='role-actions-grid'>
                        <section className='role-action-card'>
                            <div className='role-card-heading'>
                                <span>R</span>
                                <h3>Create Role</h3>
                            </div>
                            <div className='inline-form'>
                                <input
                                    type="text"
                                    placeholder="Role name"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                />
                                <button onClick={addRole}>Add Role</button>
                            </div>
                        </section>

                        <section className='role-action-card'>
                            <div className='role-card-heading menu-heading'>
                                <span>M</span>
                                <h3>Create Menu</h3>
                            </div>
                            <div className='inline-form'>
                                <input
                                    type="text"
                                    placeholder="Menu name"
                                    value={menu}
                                    onChange={(e) => setMenu(e.target.value)}
                                />
                                <button onClick={addMenu}>Add Menu</button>
                            </div>
                        </section>
                    </div>

                    <section className='permission-panel'>
                        <div className='permission-copy'>
                            <p>Permissions</p>
                            <h2>Map Menus With Roles</h2>
                            <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}>
                                <option value="">Select Role</option>
                                {(roleOptions.length > 0 ? roleOptions : ["Admin", "Manager", "TaskManager", "User"]).map((item) => (
                                    <option key={item} value={item}>{item}</option>
                                ))}
                            </select>
                        </div>

                        <div className='menu-permission-area'>
                            <div className='menu-check-grid'>
                                {permissionMenus.map((item) => {
                                    const key = getMenuKey(item);
                                    return (
                                        <label className='menu-check-item' key={key}>
                                            <input
                                                type="checkbox"
                                                checked={selectedMenuIds.includes(key)}
                                                onChange={() => toggleMenuSelection(key)}
                                            />
                                            <img src={imgurl + item.icon} alt='' />
                                            <span>{item.menu}</span>
                                        </label>
                                    );
                                })}
                            </div>
                            <button
                                className='permission-add-btn'
                                onClick={() => alert("Menus mapped with selected role")}
                            >
                                Add
                            </button>
                        </div>
                    </section>

                    <section className='users-admin-panel'>
                        <div className='admin-panel-title'>
                            <div>
                                <p>Admin</p>
                                <h2>Users</h2>
                            </div>
                            <button onClick={loadUsers}>Refresh</button>
                        </div>
                        <div className='table-wrap'>
                            <table className='users-table'>
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Role</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className='empty-cell'>No users found</td>
                                        </tr>
                                    ) : users.map((user) => (
                                        <tr key={user.id}>
                                            <td>{user.fullname}</td>
                                            <td>{user.email}</td>
                                            <td>{user.phone}</td>
                                            <td>{getRoleName(user.role)}</td>
                                            <td>{Number(user.status) === 1 ? "Active" : "Inactive"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            );
        }

        return (
            <div className='content-panel'>
                <div className='content-title'>
                    <h2>{selectedMenu}</h2>
                </div>
            </div>
        );
    };

    const addTask = async () => {
        if(task === "" || description === ""){
            alert("Enter Task and Description");
            return;
        }
        try{
            const response = await fetch(`${apibaseurl}/tasks/add`, {
                method:"POST",
                headers:{"Content-Type":"application/json"},
                body:JSON.stringify({
                    task: task,
                    desc: description
                })
            });
            const data = await response.json();
            alert(data.message);
            setTask("");
            setDescription("");
            loadTasks();
        }catch(error){
            console.log(error);
            alert("Backend Error");
        }
    };

    const addAssignedTask = async () => {
        if(assignedUser === "" || assignedTask === "" || dueDate === "" || assignmentHour === "" || assignmentMinute === ""){
            alert("Select User, Task, Date, HH and MM");
            return;
        }

        const selectedUser = users.find((user) => String(user.id) === String(assignedUser));

        try{
            const response = await fetch(`${apibaseurl}/tasks/assign`, {
                method:"POST",
                headers:{"Content-Type":"application/json"},
                body:JSON.stringify({
                    taskId: assignedTask,
                    assignedUserId: selectedUser?.id,
                    assignedUser: selectedUser?.fullname,
                    assignedRole: selectedUser ? getRoleName(selectedUser.role) : "",
                    dueDate: dueDate,
                    dueTime: `${assignmentHour.padStart(2, "0")}:${assignmentMinute.padStart(2, "0")}`
                })
            });
            const data = await response.json();
            alert(data.message);

            if(data.code === 200){
                setAssignedUser("");
                setAssignedTask("");
                setDueDate("");
                setAssignmentHour("");
                setAssignmentMinute("");
                loadTasks();
            }
        }catch(error){
            console.log(error);
            alert("Backend Error");
        }
    };

    const completeTask = async (id) => {
        try{
            const response = await fetch(`${apibaseurl}/tasks/complete/${id}`, {method:"PUT"});
            const data = await response.json();
            alert(data.message);
            if(data.code === 200){
                setShowConfetti(true);
                setTimeout(() => setShowConfetti(false), 1600);
            }
            loadTasks();
        }catch(error){
            console.log(error);
            alert("Backend Error");
        }
    };

    const deleteTask = async (id) => {
        try{
            const response = await fetch(`${apibaseurl}/tasks/delete/${id}`, {method:"DELETE"});
            const data = await response.json();
            alert(data.message);
            loadTasks();
        }catch(error){
            console.log(error);
            alert("Backend Error");
        }
    };

    const updatePassword = async () => {
        if(newPassword.trim() === ""){
            alert("Enter New Password");
            return;
        }

        try{
            const response = await fetch(`${apibaseurl}/authservice/updatepassword/${userId}`, {
                method:"PUT",
                headers:{"Content-Type":"application/json"},
                body:JSON.stringify({password: newPassword})
            });
            const data = await response.json();
            alert(data.message);

            if(data.code === 200){
                setNewPassword("");
            }
        }catch(error){
            console.log(error);
            alert("Backend Error");
        }
    };

    const deleteUser = async (id) => {
        if(String(id) === String(userId)){
            alert("You cannot remove your own account while logged in");
            return;
        }

        if(!confirm("Remove this user?")){
            return;
        }

        try{
            const response = await fetch(`${apibaseurl}/authservice/delete/${id}`, {method:"DELETE"});
            const data = await response.json();
            alert(data.message);
            loadUsers();
        }catch(error){
            console.log(error);
            alert("Backend Error");
        }
    };

    const addRole = async () => {
        if(role === ""){
            alert("Enter Role");
            return;
        }
        try{
            const response = await fetch(`${apibaseurl}/authservice/roles`, {
                method:"POST",
                headers:{"Content-Type":"application/json"},
                body:JSON.stringify({rolename: role})
            });
            const data = await response.json();
            alert(data.message);
            if(data.code === 200){
                setRole("");
                loadRoles();
            }
        }catch(error){
            console.log(error);
            alert("Backend Error");
        }
    };

    const addMenu = async () => {
        if(menu === ""){
            alert("Enter Menu");
            return;
        }
        try{
            const response = await fetch(`${apibaseurl}/authservice/menus`, {
                method:"POST",
                headers:{"Content-Type":"application/json"},
                body:JSON.stringify({menu: menu})
            });
            const data = await response.json();
            alert(data.message);
            if(data.code === 200){
                setMenu("");
                loadMenus();
                loadAllMenus();
            }
        }catch(error){
            console.log(error);
            alert("Backend Error");
        }
    };

    return (
        <div className={`home ${isSidebarCollapsed ? "sidebar-collapsed" : ""} ${isLightMode ? "light-mode" : ""}`}>
            <div className='os-waves' aria-hidden='true'></div>
            {showConfetti && (
                <div className='confetti-burst' aria-hidden='true'>
                    {Array.from({ length: 18 }, (_, index) => <span key={index}></span>)}
                </div>
            )}
            <div className='home-header'>
                <img src="/logo.png" alt='' />
                <button className='sidebar-toggle' onClick={() => setIsSidebarCollapsed((current) => !current)} aria-label='Toggle sidebar'>
                    <i className='fa-solid fa-bars'></i>
                </button>
                <div className='info'>
                    <button className='theme-toggle' onClick={() => setIsLightMode((current) => !current)}>
                        <i className={`fa-solid ${isLightMode ? "fa-moon" : "fa-sun"}`}></i>
                        <span>{isLightMode ? "Dark" : "Light"}</span>
                    </button>
                    <div className='header-profile'>
                        <span className='online-dot'></span>
                        <strong>{fullname}</strong>
                        <small>{getRoleName(loginRole)}</small>
                    </div>
                    <img src="/shutdown.png" alt='' onClick={()=>logout()} />
                </div>
            </div>
            <div className='home-workspace'>
                <div className='home-menus'>
                    <ul>
                        {visibleMenus.map((m) => (
                            <li
                                key={getMenuKey(m)}
                                className={selectedMenu === m.menu ? 'active-menu' : ''}
                                onClick={() => m.menu === "Logout" ? logout() : setSelectedMenu(m.menu)}
                                title={m.menu}
                            >
                                <i className={`fa-solid ${getMenuIcon(m.menu)}`}></i><span>{m.menu === "Dashboard" ? "Home" : m.menu}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <div className='home-content'>{renderContent()}</div>
            </div>
            <div className='floating-notification-bubble'>
                <i className='fa-solid fa-bell'></i>
                <span>{pendingTaskCount}</span>
            </div>
            {isChatOpen && (
                <section className='ai-chat-popup glass-panel'>
                    <div className='chat-title'>
                        <strong>Micro AI</strong>
                        <button onClick={() => setIsChatOpen(false)} aria-label='Close chat'>X</button>
                    </div>
                    <div className='chat-message assistant'>I can help you inspect tasks, users, roles, and completion progress.</div>
                    <div className='chat-message user'>Show today&apos;s focus</div>
                    <div className='chat-input'>Ask about tasks...</div>
                </section>
            )}
            <button className='ai-widget' aria-label='AI assistant help' onClick={() => setIsChatOpen((current) => !current)}>
                <i className='fa-solid fa-wand-magic-sparkles'></i>
                <span>AI Help</span>
            </button>
            <div className='home-footer'>Copyright @ 32054. All rights reserved.</div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default Home;
