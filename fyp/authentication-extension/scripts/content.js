chrome.storage.local.get(['enabled'], async (result) => {
  if (result.enabled) {
    console.log("Extension is enabled");

    const expectedUrl = "http://localhost:5000/sample-listings"; // Flask URL
    if (window.location.href !== expectedUrl) {
      console.log("Not on the correct page. Exiting...");
      return;
    }

    // Function to get the server IP dynamically
    async function getServerIp() {
      try {
        const response = await fetch("http://localhost:5000/get-ip");
        const data = await response.json();
        return data.ip;  // This will be the correct local network IP
      } catch (error) {
        console.error("Failed to fetch server IP:", error);
        return null;
      }
    }

    // Function to generate and update the QR code
    const updateQrCode = async (watchType, containerId) => {
      const serverIp = await getServerIp();
      if (!serverIp) return;

      const timestamp = Date.now();
      const qrCodeUrl = `http://${serverIp}:5000/${watchType}?t=${timestamp}`;

      // Find the QR code container within the specified watch container
      const watchContainer = document.getElementById(containerId);
      if (!watchContainer) return;

      let qrCodeContainer = document.getElementById(`qr-code-container-${containerId}`);
      if (!qrCodeContainer) {
        qrCodeContainer = document.createElement("div");
        qrCodeContainer.id = `qr-code-container-${containerId}`;
        watchContainer.appendChild(qrCodeContainer);
      }

      let qrCodeLink = document.getElementById(`qr-code-link-${containerId}`);
      if (!qrCodeLink) {
        qrCodeLink = document.createElement("a");
        qrCodeLink.id = `qr-code-link-${containerId}`;
        qrCodeLink.style.display = "block";
        qrCodeLink.style.marginTop = "10px";
        qrCodeLink.style.marginBottom = "10px";
        qrCodeLink.style.color = "green";
        qrCodeLink.style.fontSize = "20px";
        qrCodeLink.style.textDecoration = "none";
        qrCodeContainer.appendChild(qrCodeLink);
      }

      // Remove only the QR image, not the entire container
      const qrImage = qrCodeContainer.querySelector("img");
      if (qrImage) {
        qrImage.remove();
      }

      // Generate the new QR code
      new QRCode(qrCodeContainer, {
        text: qrCodeUrl,
        width: 128,
        height: 128
      });

      // Update the clickable URL
      qrCodeLink.href = qrCodeUrl;
      qrCodeLink.innerText = "✅ - Item has been authenticated by a professional and has a certificate of authenticity.";
      qrCodeLink.target = "_blank";  // Open in a new tab

      console.log(`QR code and link updated for ${watchType}.`);
    };

    // Check for Rolex 16610 and generate the QR code
    const rolex16610Container = document.getElementById("rolex-16610");
    if (rolex16610Container) {
      console.log("Found Rolex 16610 section");
      updateQrCode('rolex-16610', 'rolex-16610');
      setInterval(() => updateQrCode('rolex-16610', 'rolex-16610'), 3000);
    }

    // Check for Rolex Bluesy and generate the QR code
    const rolexBluesyContainer = document.getElementById("rolex-bluesy");
    if (rolexBluesyContainer) {
      console.log("Found Rolex Bluesy section");
      updateQrCode('rolex-bluesy', 'rolex-bluesy');
      setInterval(() => updateQrCode('rolex-bluesy', 'rolex-bluesy'), 3000);
    }

    // Check for Rolex Ladies and append a red warning message
    const rolexLadiesContainer = document.getElementById("rolex-ladies");
    if (rolexLadiesContainer) {
      console.log("Found Rolex Ladies section - Marking as unauthenticated.");

      let warningMessage = document.getElementById("rolex-ladies-warning");
      if (!warningMessage) {
        warningMessage = document.createElement("p");
        warningMessage.id = "rolex-ladies-warning";
        warningMessage.innerHTML = "❌ <strong style='color: red;'>This item has not been authenticated.</strong>";
        warningMessage.style.fontSize = "18px";
        warningMessage.style.marginTop = "10px";
        rolexLadiesContainer.appendChild(warningMessage);
      }
    }

  } else {
    console.log("Extension is disabled");
  }
});
