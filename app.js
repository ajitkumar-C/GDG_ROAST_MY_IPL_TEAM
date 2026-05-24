/**
 * Roast My IPL Team - Core Application Logic
 * Powered by Vanilla JS and Web Audio API
 */

document.addEventListener("DOMContentLoaded", () => {
  // ==========================================================================
  // State Management
  // ==========================================================================
  let selectedTeamKey = null;
  let currentSeverity = "mild";
  let soundEnabled = true;
  let typewriterRunning = false;
  let typewriterInterval = null;
  
  // Audio Context (Lazy initialized on first click to bypass browser block)
  let audioCtx = null;

  // Funny Coping Responses for teams
  const COPING_RESPONSES = {
    RCB: [
      "But look at our fan base! Chinnaswamy is always full! 🔴🔴",
      "Virat Kohli has 80+ international centuries, what does your captain have?",
      "Wait until next year. The calculator says we can still qualify if MI loses by 180 runs!",
      "At least the Women's team won the WPL! RCB RCB!"
    ],
    CSK: [
      "Whistle Podu! 5 trophies! 💛💛",
      "Thala is playing till 2050! Thala for a reason!",
      "Defending champions or not, we have the best management and Dhoni's brain.",
      "But Dhoni's entry at number 8 was so cinematic, did you see the decibels?"
    ],
    MI: [
      "We have 5 trophies, bro! Real champions! 💙💙",
      "We are just slow starters, we will win the next 6 games in a row.",
      "Rohit Sharma is the GOAT captain. Hardik is our prince.",
      "Wait for the auction, we will buy back everyone and win."
    ],
    KKR: [
      "Korbo Lorbo Jeetbo! Shah Rukh Khan is our owner! 💜💜",
      "Sunil Narine's poker face is worth 10 trophies.",
      "We paid 24 Crore for Starc and won the cup, that is business acumen!",
      "Russell and Narine can win games with one leg and one eye."
    ],
    SRH: [
      "We scored 287! The highest score in IPL history! 🧡🖤",
      "Pat Cummins silenced 1.3 billion people, your team is nothing.",
      "Kavya Maran is smiling, that is our real trophy.",
      "Our powerplay scoring rate is faster than a sports car!"
    ],
    DC: [
      "Rishabh Pant is back! That is better than any trophy! 💙🔴",
      "Delhi has the best young players on paper.",
      "Next year is definitely our year, Ganguly is making a new plan.",
      "At least we made the finals in 2020..."
    ],
    PBKS: [
      "Preity Zinta is smiling, that's enough for us! ❤️🤍",
      "Shashank and Ashutosh are building the future of Indian cricket.",
      "We only lose matches in the final over, it's about giving fans a show!",
      "We have the best moral victories in the league."
    ],
    RR: [
      "Sanju Samson deserves to be the Indian team captain! 💖💙",
      "Yuzi Chahal's reels are the best entertainment in the world.",
      "We won the inaugural season in 2008! History matters!",
      "Halla Bol! Our social media admin has more followers than the team."
    ],
    GT: [
      "We won in our debut season! Who else did that? 💙⚡",
      "Shubman Gill is the future king of world cricket.",
      "Nehra ji will fix everything with a bottle of coconut water and a paper slip.",
      "Aava De! The Gujarat spirit never gives up."
    ],
    LSG: [
      "Strike rate is overrated anyway, KL Rahul plays anchor! 🩵🧡",
      "Lucknow has Biryani, what does your city have?",
      "Sanjiv Goenka is just showing his passion for the team!",
      "At least we made the playoffs in our first two years."
    ]
  };

  // ==========================================================================
  // DOM Elements Selector
  // ==========================================================================
  const teamGrid = document.getElementById("team-grid");
  const severitySelector = document.getElementById("severity-selector");
  const gaugeFill = document.getElementById("gauge-fill");
  const btnAudio = document.getElementById("btn-audio");
  const systemStatus = document.getElementById("system-status");
  const selectedTeamBadge = document.getElementById("selected-team-badge");
  const consoleCard = document.getElementById("console-card");
  const consoleTitle = document.getElementById("console-title");
  const consoleBody = document.getElementById("console-body");
  const roastOutput = document.getElementById("roast-output");
  const roastText = document.getElementById("roast-text");
  const btnRoast = document.getElementById("btn-roast");
  const copingContainer = document.getElementById("coping-container");
  const copingAvatar = document.getElementById("coping-avatar");
  const copingText = document.getElementById("coping-text");
  const actionsPanel = document.getElementById("actions-panel");
  const btnCopy = document.getElementById("btn-copy");
  const btnDownload = document.getElementById("btn-download");
  const btnBurnWard = document.getElementById("btn-burn-ward");
  const modalContainer = document.getElementById("modal-container");
  const modalBodyContent = document.getElementById("modal-body-content");
  const modalClose = document.getElementById("modal-close");
  const particlesContainer = document.getElementById("particles-container");

  // ==========================================================================
  // Sound FX Engine (Web Audio API Synthesizer)
  // ==========================================================================
  const initAudio = () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  };

  const playSynthSound = (freqs, duration, type = "sine", delay = 0) => {
    if (!soundEnabled) return;
    initAudio();
    
    setTimeout(() => {
      try {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.type = type;
        
        // Handle frequency sweeps/chords
        if (freqs.length === 1) {
          osc.frequency.setValueAtTime(freqs[0], audioCtx.currentTime);
        } else {
          osc.frequency.setValueAtTime(freqs[0], audioCtx.currentTime);
          const step = duration / (freqs.length - 1);
          for (let i = 1; i < freqs.length; i++) {
            osc.frequency.exponentialRampToValueAtTime(freqs[i], audioCtx.currentTime + (i * step));
          }
        }
        
        // Envelope
        gainNode.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.12, audioCtx.currentTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
      } catch (e) {
        console.error("Audio playback error:", e);
      }
    }, delay);
  };

  const playSelectSound = () => {
    playSynthSound([523.25, 783.99], 0.15, "triangle"); // C5 to G5 quick rising beep
  };

  const playBleepSound = () => {
    // Soft typing click
    playSynthSound([1200], 0.04, "sine");
  };

  const playBurnSound = () => {
    // Dynamic sizzle/sweep sound
    playSynthSound([300, 1500, 200], 0.4, "sawtooth");
    playSynthSound([600, 800], 0.25, "triangle", 100);
  };

  const playNuclearSound = () => {
    // Rising alarm siren
    playSynthSound([150, 450, 150, 450], 0.8, "sawtooth");
    // Deep bass rattle
    playSynthSound([80, 50], 0.8, "triangle", 50);
  };

  const playErrorSound = () => {
    playSynthSound([220, 110], 0.3, "sawtooth"); // Deep buzzer
  };

  const playCopeSound = () => {
    // Sad dropping trombone note
    playSynthSound([349.23, 261.63, 196.00], 0.6, "sine");
  };

  // Toggle Audio Event
  btnAudio.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    const volOn = btnAudio.querySelector(".icon-volume-on");
    const volOff = btnAudio.querySelector(".icon-volume-off");
    const textNode = btnAudio.querySelector(".btn-text");
    
    if (soundEnabled) {
      volOn.classList.remove("hidden");
      volOff.classList.add("hidden");
      textNode.textContent = "SOUND ON";
      initAudio();
      playSelectSound();
    } else {
      volOn.classList.add("hidden");
      volOff.classList.remove("hidden");
      textNode.textContent = "MUTED";
    }
  });

  // ==========================================================================
  // Dynamic Team grid injection & emblems
  // ==========================================================================
  const renderTeamCards = () => {
    teamGrid.innerHTML = "";
    
    Object.keys(IPL_ROASTS).forEach(key => {
      const team = IPL_ROASTS[key];
      const card = document.createElement("div");
      card.className = "team-card";
      card.dataset.team = key;
      card.style.setProperty("--card-color", team.colors.primary);
      card.style.setProperty("--card-color-glow", team.colors.bgGlow);
      
      // We generate premium stylized vector letters as emblems for crispy scaling
      card.innerHTML = `
        <div class="team-emblem-wrapper">
          <span class="team-badge-text">${team.short}</span>
        </div>
        <div class="team-card-name">${team.name}</div>
        <div class="team-slogan-tooltip">"${team.slogan}"</div>
      `;
      
      card.addEventListener("click", () => selectTeam(key, card));
      teamGrid.appendChild(card);
    });
  };

  const selectTeam = (key, cardEl) => {
    initAudio();
    playSelectSound();
    
    // Remove selected state from other cards
    document.querySelectorAll(".team-card").forEach(card => card.classList.remove("selected"));
    
    // Add selected state
    cardEl.classList.add("selected");
    selectedTeamKey = key;
    
    const team = IPL_ROASTS[key];
    
    // Dynamic Theme Transition
    document.documentElement.style.setProperty("--theme-primary", team.colors.primary);
    document.documentElement.style.setProperty("--theme-secondary", team.colors.secondary);
    document.documentElement.style.setProperty("--theme-bg-glow", team.colors.bgGlow);

    // Update Indicators
    systemStatus.textContent = `TARGET ACQUIRED: ${team.name.toUpperCase()}`;
    selectedTeamBadge.textContent = team.short;
    selectedTeamBadge.style.color = team.colors.primary;
    selectedTeamBadge.style.borderColor = team.colors.primary;
    selectedTeamBadge.style.background = team.colors.bgGlow;
    
    // Enable Roast Button
    btnRoast.classList.remove("disabled");
    btnRoast.removeAttribute("disabled");
    
    // Reset output when switching teams
    resetConsole();
    
    // Spawn ambient glowing particles matching team color
    createParticles(team.colors.primary);
  };

  const resetConsole = () => {
    if (typewriterRunning) {
      clearInterval(typewriterInterval);
      typewriterRunning = false;
    }
    roastOutput.classList.add("hidden");
    roastText.textContent = "";
    copingContainer.classList.add("hidden");
    actionsPanel.classList.add("hidden");
    consoleCard.classList.remove("shake-element");
    consoleTitle.textContent = "EMOTIONAL_DAMAGE.EXE";
  };

  // ==========================================================================
  // Float Particles Generation
  // ==========================================================================
  const createParticles = (color) => {
    particlesContainer.innerHTML = "";
    const particleCount = 15;
    
    for (let i = 0; i < particleCount; i++) {
      const p = document.createElement("div");
      p.className = "particle";
      p.style.background = color;
      p.style.left = `${Math.random() * 100}vw`;
      p.style.width = `${Math.random() * 8 + 4}px`;
      p.style.height = p.style.width;
      
      const delay = Math.random() * 4;
      const duration = Math.random() * 3 + 3;
      p.style.animationDelay = `${delay}s`;
      p.style.animationDuration = `${duration}s`;
      
      particlesContainer.appendChild(p);
    }
  };

  // ==========================================================================
  // Severity Slider & Gauge
  // ==========================================================================
  severitySelector.addEventListener("click", (e) => {
    const btn = e.target.closest(".severity-btn");
    if (!btn) return;
    
    initAudio();
    playSelectSound();
    
    document.querySelectorAll(".severity-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    
    currentSeverity = btn.dataset.level;
    
    // Update visual gauge filling
    let fillPercent = "25%";
    if (currentSeverity === "spicy") fillPercent = "50%";
    if (currentSeverity === "savage") fillPercent = "75%";
    if (currentSeverity === "nuclear") fillPercent = "100%";
    
    gaugeFill.style.width = fillPercent;
  });

  // ==========================================================================
  // Roast Generator Core & Typewriter effect
  // ==========================================================================
  btnRoast.addEventListener("click", () => {
    if (!selectedTeamKey) return;
    
    resetConsole();
    
    const team = IPL_ROASTS[selectedTeamKey];
    const categoryRoasts = team.roasts[currentSeverity];
    
    // Pick random roast from selected level
    const randomIndex = Math.floor(Math.random() * categoryRoasts.length);
    const selectedRoast = categoryRoasts[randomIndex];
    
    // Visual Shake effect for Savage/Nuclear
    if (currentSeverity === "savage" || currentSeverity === "nuclear") {
      consoleCard.classList.add("shake-element");
      if (currentSeverity === "nuclear") {
        playNuclearSound();
        consoleTitle.textContent = "⚠️ MELTDOWN IN PROGRESS ⚠️";
      } else {
        playBurnSound();
        consoleTitle.textContent = "🔥 INFLICTING MAXIMUM PAIN 🔥";
      }
    } else {
      playSynthSound([440, 880], 0.25, "sine"); // Double chirp
      consoleTitle.textContent = "CALCULATING BURN...";
    }
    
    // Display Output Container
    roastOutput.classList.remove("hidden");
    
    // Start Typewriter
    typewriterRunning = true;
    let charIndex = 0;
    const typingSpeed = currentSeverity === "nuclear" ? 18 : 30; // Faster typewriter for long nuclear burns
    
    typewriterInterval = setInterval(() => {
      if (charIndex < selectedRoast.length) {
        roastText.textContent += selectedRoast.charAt(charIndex);
        
        // Soft audio tick every 2 characters for typing immersion
        if (charIndex % 3 === 0) {
          playBleepSound();
        }
        
        charIndex++;
      } else {
        clearInterval(typewriterInterval);
        typewriterRunning = false;
        
        // Done Typing Actions
        consoleTitle.textContent = "ANALYSIS COMPLETE (STILL 0 TROPHIES)";
        actionsPanel.classList.remove("hidden");
        
        // Trigger Coping Bubble
        triggerCopingMechanism();
      }
    }, typingSpeed);
  });

  // Coping Bubble Trigger
  const triggerCopingMechanism = () => {
    const list = COPING_RESPONSES[selectedTeamKey];
    const randomCope = list[Math.floor(Math.random() * list.length)];
    
    // Change emojis based on severity
    let avatar = "😭";
    if (currentSeverity === "mild") avatar = "🤫";
    if (currentSeverity === "spicy") avatar = "🙄";
    if (currentSeverity === "savage") avatar = "😡";
    if (currentSeverity === "nuclear") avatar = "💀";
    
    copingAvatar.textContent = avatar;
    copingText.textContent = `"${randomCope}"`;
    copingContainer.classList.remove("hidden");
    
    playCopeSound();
  };

  // ==========================================================================
  // Actions Panel Buttons (Copy, Download, Burn Ward)
  // ==========================================================================
  
  // Copy Roast Text
  btnCopy.addEventListener("click", () => {
    const textToCopy = roastText.textContent;
    if (!textToCopy) return;
    
    navigator.clipboard.writeText(textToCopy).then(() => {
      initAudio();
      playSelectSound();
      
      const origText = btnCopy.querySelector("span").textContent;
      btnCopy.querySelector("span").textContent = "Copied! ✔️";
      
      setTimeout(() => {
        btnCopy.querySelector("span").textContent = origText;
      }, 2000);
    }).catch(err => {
      console.error("Could not copy text: ", err);
    });
  });

  // Burn Certificate Download Modal
  btnDownload.addEventListener("click", () => {
    if (!selectedTeamKey) return;
    
    initAudio();
    playSelectSound();
    
    const team = IPL_ROASTS[selectedTeamKey];
    const dateStr = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
    
    modalBodyContent.innerHTML = `
      <div class="certificate-card" style="--theme-primary: ${team.colors.primary}; --theme-secondary: ${team.colors.secondary};">
        <div class="cert-header">
          <div class="cert-stamp">OFFICIAL MEDICAL REPORT</div>
          <h4 class="cert-title">CERTIFICATE OF SAVAGE BURN</h4>
          <p class="cert-subtitle">Issued by the Clinical Board of Cricket Memetics</p>
        </div>
        <div class="cert-body">
          <div class="cert-row">
            <span class="cert-label">Patient Name:</span>
            <span class="cert-value">Average ${team.short} Supporter</span>
          </div>
          <div class="cert-row">
            <span class="cert-label">Affiliation:</span>
            <span class="cert-value">${team.name}</span>
          </div>
          <div class="cert-row">
            <span class="cert-label">Date of Injury:</span>
            <span class="cert-value">${dateStr}</span>
          </div>
          <div class="cert-row">
            <span class="cert-label">Severity Level:</span>
            <span class="cert-value">
              <span class="cert-badge badge-${currentSeverity}">${currentSeverity}</span>
            </span>
          </div>
          <div class="cert-row" style="flex-direction: column; margin-top: 0.8rem;">
            <span class="cert-label" style="width: 100%; margin-bottom: 0.3rem;">Burn Diagnosis:</span>
            <span class="cert-value highlight-burn">${roastText.textContent}</span>
          </div>
        </div>
        
        <div class="cert-footer">
          <div class="cert-sign-box">
            <div class="cert-signature" style="color: ${team.colors.primary}">Dr. ApplyColdWater</div>
            <div class="cert-sign-label">Chief of Burn Unit</div>
          </div>
          <div class="cert-sign-box">
            <div class="cert-signature" style="color: ${team.colors.secondary}">0_TROPHIES_FOUND</div>
            <div class="cert-sign-label">Umpire In-Charge</div>
          </div>
        </div>
      </div>
      
      <div class="cert-actions">
        <button class="cert-act-btn" id="btn-cert-print" style="background: ${team.colors.primary}">🖨️ Print Certificate</button>
        <button class="cert-act-btn" id="btn-cert-copy" style="background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15)">📋 Copy Details</button>
      </div>
    `;
    
    // Add print action
    document.getElementById("btn-cert-print").addEventListener("click", () => {
      window.print();
    });
    
    document.getElementById("btn-cert-copy").addEventListener("click", () => {
      const detailsText = `
=== CERTIFICATE OF SAVAGE BURN ===
Patient: Average ${team.short} Supporter
Team: ${team.name}
Severity: ${currentSeverity.toUpperCase()}
Diagnosis: "${roastText.textContent}"
==================================
Roast your team here: ${window.location.href}
      `;
      navigator.clipboard.writeText(detailsText.trim());
      const copyBtn = document.getElementById("btn-cert-copy");
      copyBtn.textContent = "Copied! ✔️";
      setTimeout(() => { copyBtn.textContent = "📋 Copy Details"; }, 1500);
    });

    // Open Modal
    modalContainer.classList.remove("hidden");
  });

  // Locate Burn Ward Button
  btnBurnWard.addEventListener("click", () => {
    initAudio();
    playErrorSound();
    
    modalBodyContent.innerHTML = `
      <div class="burn-ward-card">
        <div class="ward-icon">🚨</div>
        <h4 class="ward-title">MEDICAL MELTDOWN IN PROGRESS</h4>
        <p class="ward-alert-text">Savage levels have caused third-degree fan-base burns. Initiating emergency radar...</p>
        
        <div class="radar-sweep-container">
          <div class="radar-target radar-target-1"></div>
          <div class="radar-target radar-target-2"></div>
        </div>
        
        <div class="ward-stats">
          <div class="ward-stat-row">
            <span class="ward-stat-label">Patient Temperature:</span>
            <span class="ward-stat-val">Critical (104°F)</span>
          </div>
          <div class="ward-stat-row">
            <span class="ward-stat-label">Distance to Nearest Ice Pack:</span>
            <span class="ward-stat-val">0.4 km</span>
          </div>
          <div class="ward-stat-row">
            <span class="ward-stat-label">Distance to Empty Trophy Cabinet:</span>
            <span class="ward-stat-val">0.0 km (Extremely Cool Room)</span>
          </div>
          <div class="ward-stat-row" style="border-top: 1px solid rgba(255,255,255,0.08); padding-top: 0.4rem; margin-top: 0.4rem;">
            <span class="ward-stat-label">First-Aid Recommendation:</span>
            <span class="ward-stat-val" style="color: var(--text-primary)">Apply cold water directly to affected area. Avoid watching match highlights for next 48 hours.</span>
          </div>
        </div>
      </div>
    `;
    
    modalContainer.classList.remove("hidden");
  });

  // Close Modal Events
  modalClose.addEventListener("click", () => {
    modalContainer.classList.add("hidden");
    initAudio();
    playSelectSound();
  });
  
  modalContainer.addEventListener("click", (e) => {
    if (e.target === modalContainer) {
      modalContainer.classList.add("hidden");
      initAudio();
      playSelectSound();
    }
  });

  // Keyboard close support
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modalContainer.classList.contains("hidden")) {
      modalContainer.classList.add("hidden");
    }
  });

  // ==========================================================================
  // Initialization Sequence
  // ==========================================================================
  renderTeamCards();
  createParticles("rgba(230, 30, 45, 0.4)");
  
  // Interactive hover start sounds
  document.addEventListener("click", () => {
    // Standard user click interaction initialization for Chrome Web Audio security policy
    initAudio();
  }, { once: true });
});
