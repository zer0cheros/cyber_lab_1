
const responseMessage = document.getElementById("responseMessage");
const sendbtn = document.getElementById("sendMessage");

sendbtn.addEventListener("click", () => {
    const msg = document.getElementById("message").value;
    responseMessage.innerHTML = msg
})
    