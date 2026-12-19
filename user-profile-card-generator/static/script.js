/**
 * User Profile Card Generator - Frontend Script
 * ---------------------------------------------
 * Sends profile data to the Flask backend via fetch() POST /profile
 * and builds the profile card exclusively from the server's JSON response
 * using safe DOM methods and textContent (never innerHTML for user data).
 */

const MAX_BIO_LENGTH = 200;

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("profile-form");
    const nameInput = document.getElementById("name");
    const bioInput = document.getElementById("bio");
    const imageUrlInput = document.getElementById("image-url");
    const bioCounter = document.getElementById("bio-counter");

    const generateBtn = document.getElementById("generate-btn");
    const btnSpinner = document.getElementById("btn-spinner");
    const btnText = document.getElementById("btn-text");
    const clearBtn = document.getElementById("clear-btn");

    const errorBox = document.getElementById("error-box");
    const errorMessage = document.getElementById("error-message");

    const emptyState = document.getElementById("empty-state");
    const loadingState = document.getElementById("loading-state");
    const cardContainer = document.getElementById("profile-card-container");

    const fieldMap = {
        name: nameInput,
        bio: bioInput,
        image_url: imageUrlInput,
    };

    /** Update the live bio character counter and style thresholds. */
    function updateBioCounter() {
        const currentLength = bioInput.value.length;
        bioCounter.textContent = `${currentLength} / ${MAX_BIO_LENGTH}`;
        bioCounter.classList.remove("near-limit", "over-limit");

        if (currentLength > MAX_BIO_LENGTH) {
            bioCounter.classList.add("over-limit");
        } else if (currentLength >= 170) {
            bioCounter.classList.add("near-limit");
        }
    }

    /** Show an error message returned by the backend (or network failure). */
    function showError(message, fieldName) {
        errorMessage.textContent = message;
        errorBox.classList.remove("hidden");

        clearFieldErrors();
        if (fieldName && fieldMap[fieldName]) {
            fieldMap[fieldName].classList.add("input-error");
            fieldMap[fieldName].focus();
        }
    }

    /** Hide the error banner and clear field highlight borders. */
    function hideError() {
        errorMessage.textContent = "";
        errorBox.classList.add("hidden");
        clearFieldErrors();
    }

    /** Remove error styling from all inputs. */
    function clearFieldErrors() {
        Object.values(fieldMap).forEach((input) => {
            input.classList.remove("input-error");
        });
    }

    /** Toggle loading UI while waiting for the Flask backend response. */
    function setLoading(isLoading) {
        generateBtn.disabled = isLoading;
        clearBtn.disabled = isLoading;
        btnSpinner.classList.toggle("hidden", !isLoading);
        btnText.textContent = isLoading ? "Generating..." : "Generate Profile";

        if (isLoading) {
            emptyState.classList.add("hidden");
            cardContainer.classList.add("hidden");
            loadingState.classList.remove("hidden");
        } else {
            loadingState.classList.add("hidden");
        }
    }

    /** Generate up to 2 uppercase initials for the image fallback avatar. */
    function getInitials(fullName) {
        const parts = fullName.trim().split(/\s+/).filter(Boolean);
        if (parts.length === 0) {
            return "?";
        }
        if (parts.length === 1) {
            return parts[0].slice(0, 2).toUpperCase();
        }
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }

    /** Reset the preview column to the default empty placeholder. */
    function showEmptyState() {
        cardContainer.replaceChildren();
        cardContainer.classList.add("hidden");
        loadingState.classList.add("hidden");
        emptyState.classList.remove("hidden");
    }

    /**
     * Build and render the profile card ONLY from the JSON data
     * returned by the Flask server. Uses createElement + textContent
     * so HTML tags like <b>hi</b> are rendered safely as plain text.
     */
    function renderProfileCard(serverData) {
        const card = document.createElement("article");
        card.className = "profile-card";

        // Top gradient banner
        const banner = document.createElement("div");
        banner.className = "card-banner";
        card.appendChild(banner);

        // Card content body
        const body = document.createElement("div");
        body.className = "card-body";

        // Avatar wrapper with rounded image + friendly fallback
        const avatarWrapper = document.createElement("div");
        avatarWrapper.className = "avatar-wrapper";

        const avatarImg = document.createElement("img");
        avatarImg.className = "profile-avatar";
        avatarImg.src = serverData.image_url;
        avatarImg.alt = `${serverData.name}'s profile picture`;

        const fallbackNote = document.createElement("p");
        fallbackNote.className = "image-fallback-note hidden";
        fallbackNote.textContent = "Profile image could not be loaded — displaying initials instead.";

        // If the validated HTTPS image fails to load, show a friendly initials avatar
        avatarImg.addEventListener("error", () => {
            const fallbackAvatar = document.createElement("div");
            fallbackAvatar.className = "avatar-fallback";
            fallbackAvatar.setAttribute("aria-label", `${serverData.name} initials`);
            fallbackAvatar.textContent = getInitials(serverData.name);

            avatarImg.replaceWith(fallbackAvatar);
            fallbackNote.classList.remove("hidden");
        });

        avatarWrapper.appendChild(avatarImg);
        body.appendChild(avatarWrapper);

        // "PROFILE CREATED" badge
        const badge = document.createElement("div");
        badge.className = "status-badge";

        const dot = document.createElement("span");
        dot.className = "status-dot";
        dot.setAttribute("aria-hidden", "true");

        const badgeText = document.createElement("span");
        badgeText.textContent = serverData.label || "PROFILE CREATED";

        badge.appendChild(dot);
        badge.appendChild(badgeText);
        body.appendChild(badge);

        // Full Name (plain text via textContent)
        const nameHeading = document.createElement("h3");
        nameHeading.className = "profile-name";
        nameHeading.textContent = serverData.name;
        body.appendChild(nameHeading);

        // Bio (plain text via textContent)
        const bioParagraph = document.createElement("p");
        bioParagraph.className = "profile-bio";
        bioParagraph.textContent = serverData.bio;
        body.appendChild(bioParagraph);

        // Optional fallback note when an image URL is broken
        body.appendChild(fallbackNote);

        // Card footer confirming backend validation
        const footer = document.createElement("div");
        footer.className = "card-footer";

        const checkIcon = document.createElement("span");
        checkIcon.className = "footer-check";
        checkIcon.setAttribute("aria-hidden", "true");
        checkIcon.textContent = "✓";

        const footerText = document.createElement("span");
        footerText.textContent = "Validated by Flask backend";

        footer.appendChild(checkIcon);
        footer.appendChild(footerText);
        body.appendChild(footer);

        card.appendChild(body);

        // Swap in the newly generated card safely
        cardContainer.replaceChildren(card);
        emptyState.classList.add("hidden");
        cardContainer.classList.remove("hidden");
    }

    // Live character counter and error clearing on input
    bioInput.addEventListener("input", () => {
        updateBioCounter();
        bioInput.classList.remove("input-error");
    });

    nameInput.addEventListener("input", () => {
        nameInput.classList.remove("input-error");
    });

    imageUrlInput.addEventListener("input", () => {
        imageUrlInput.classList.remove("input-error");
    });

    // Clear Form button handler
    clearBtn.addEventListener("click", () => {
        form.reset();
        updateBioCounter();
        hideError();
        showEmptyState();
        nameInput.focus();
    });

    // Form submit handler using Fetch API
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        hideError();
        setLoading(true);

        const payload = {
            name: nameInput.value,
            bio: bioInput.value,
            image_url: imageUrlInput.value,
        };

        try {
            const response = await fetch("/profile", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok) {
                // Do not generate a profile card when validation fails
                showEmptyState();
                showError(
                    data.error || "Unable to create profile. Please check your inputs.",
                    data.field
                );
                return;
            }

            // Build the profile card strictly from the Flask backend JSON response
            renderProfileCard(data);
        } catch (err) {
            showEmptyState();
            showError("Could not connect to the server. Please make sure Flask is running.");
        } finally {
            setLoading(false);
        }
    });

    // Initialize character counter on load
    updateBioCounter();
});
