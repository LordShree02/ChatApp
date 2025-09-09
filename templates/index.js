const socket = io();
    let username = "";

    // Ask for username
    while (!username) { username = prompt("Enter your username:"); }

    const chatBox = document.getElementById("chat");
    const typingDiv = document.getElementById("typing");
    const msgInput = document.getElementById("msg");
    let typingTimeout;

    console.log(`⠀⠀⠀⠀⠀⢀⣤⠤⠤⠤⠤⠤⠤⠤⠤⠤⠤⢤⣤⣀⣀⡀⠀⠀⠀⠀⠀⠀
⠀⠀⠀⠀⢀⡼⠋⠀⣀⠄⡂⠍⣀⣒⣒⠂⠀⠬⠤⠤⠬⠍⠉⠝⠲⣄⡀⠀⠀
⠀⠀⠀⢀⡾⠁⠀⠊⢔⠕⠈⣀⣀⡀⠈⠆⠀⠀⠀⡍⠁⠀⠁⢂⠀⠈⣷⠀⠀
⠀⠀⣠⣾⠥⠀⠀⣠⢠⣞⣿⣿⣿⣉⠳⣄⠀⠀⣀⣤⣶⣶⣶⡄⠀⠀⣘⢦⡀
⢀⡞⡍⣠⠞⢋⡛⠶⠤⣤⠴⠚⠀⠈⠙⠁⠀⠀⢹⡏⠁⠀⣀⣠⠤⢤⡕⠱⣷
⠘⡇⠇⣯⠤⢾⡙⠲⢤⣀⡀⠤⠀⢲⡖⣂⣀⠀⠀⢙⣶⣄⠈⠉⣸⡄⠠⣠⡿
⠀⠹⣜⡪⠀⠈⢷⣦⣬⣏⠉⠛⠲⣮⣧⣁⣀⣀⠶⠞⢁⣀⣨⢶⢿⣧⠉⡼⠁
⠀⠀⠈⢷⡀⠀⠀⠳⣌⡟⠻⠷⣶⣧⣀⣀⣹⣉⣉⣿⣉⣉⣇⣼⣾⣿⠀⡇⠀
⠀⠀⠀⠈⢳⡄⠀⠀⠘⠳⣄⡀⡼⠈⠉⠛⡿⠿⠿⡿⠿⣿⢿⣿⣿⡇⠀⡇⠀
⠀⠀⠀⠀⠀⠙⢦⣕⠠⣒⠌⡙⠓⠶⠤⣤⣧⣀⣸⣇⣴⣧⠾⠾⠋⠀⠀⡇⠀
⠀⠀⠀⠀⠀⠀⠀⠈⠙⠶⣭⣒⠩⠖⢠⣤⠄⠀⠀⠀⠀⠀⠠⠔⠁⡰⠀⣧⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠉⠛⠲⢤⣀⣀⠉⠉⠀⠀⠀⠀⠀⠁⠀⣠⠏⠀
⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠉⠉⠛⠒⠲⠶⠤⠴⠒⠚⠁ Made By LordShree ⠀`)
    // Add message to chat
    function addMsg(html, cls="msg") {
      const div = document.createElement("div");
      div.className = cls;
      div.innerHTML = html;
      chatBox.appendChild(div);
      div.scrollIntoView();
    }

    // Send chat message
    function sendMessage() {
      const text = msgInput.value.trim();
      if (!text) return;
      socket.emit("chat_message", { user: username, text });
      msgInput.value = "";
      socket.emit("stop_typing", username);
      msgInput.focus();
    }

    // Typing indicators
    msgInput.addEventListener("input", () => {
      socket.emit("typing", username);
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => { socket.emit("stop_typing", username); }, 1000);
    });

    // Enter key to send
    msgInput.addEventListener("keydown", (e) => { if (e.key === "Enter") sendMessage(); });

    // Receive chat messages
    socket.on("chat_message", data => {
      addMsg(`<strong style="color:${data.color}">${data.user}</strong>: ${data.text}`);
    });

    // Receive system messages
    socket.on("system_message", text => addMsg(text, "system"));

    // Typing indicators
    socket.on("user_typing", name => typingDiv.textContent = `${name} is typing...`);
    socket.on("user_stop_typing", name => typingDiv.textContent = "");

    // Notify server we joined
    socket.emit("join", username);