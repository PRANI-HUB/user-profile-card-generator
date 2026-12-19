# User Profile Card Generator

A clean, modern, full-stack web application built with **Python Flask**, **HTML5**, **CSS3**, and **JavaScript (Fetch API)**. Users enter their full name, short bio, and an HTTPS profile image URL into a responsive form. The frontend sends this data as JSON to the Flask backend via a `POST` request, the server validates every field, and the frontend dynamically builds a styled profile card **strictly from the backend's JSON response**.

---

## Features

- **Real Full-Stack Flow:** Frontend communicates with the Flask backend using `fetch()` and JSON over `POST /profile`.
- **Server-Side Validation:** All input rules are strictly enforced in Python on the Flask server (never relying on frontend checks alone).
- **Live Bio Character Counter:** Displays real-time character count out of `200`, highlighting amber near the limit and red when exceeded.
- **Loading Indicator:** Displays a button spinner and preview loading state while awaiting the server response.
- **Clear Error Handling:** Shows the exact error message returned by Flask on HTTP `400` responses and highlights the invalid input field. No card is generated when validation fails.
- **Safe Text Rendering (XSS Protection):** Uses DOM APIs and `textContent` instead of `innerHTML`, so inputs like `<b>hi</b>` render safely as plain text.
- **Broken Image Fallback:** Displays a clean gradient initials avatar and a helpful notice if an HTTPS image URL cannot be loaded.
- **Clear Form Button:** Resets all form inputs, character counter, error messages, and the preview panel.
- **Responsive Blue, Purple & White UI:** Works smoothly on desktop and mobile screens.

---

## Technologies Used

- **Backend:** Python 3, Flask
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Communication:** JavaScript Fetch API (`POST` with `application/json`)
- **Validation:** Python server-side validation (`urllib.parse` + field checks)

---

## Project Folder Structure

```text
user-profile-card-generator/
│
├── app.py                  # Flask backend server and POST /profile validation API
├── requirements.txt        # Python project dependencies
├── README.md               # Project documentation
├── .gitignore              # Ignored files and folders for Git
│
├── templates/
│   └── index.html          # Main HTML page served by Flask
│
└── static/
    ├── style.css           # Modern blue, purple, and white responsive styling
    └── script.js           # Fetch API logic, loading state, and safe DOM rendering
```

---

## Installation Instructions

### 1. Prerequisites

Make sure **Python 3.8+** is installed on your system. Check in your terminal:

```bash
python --version
```

### 2. Navigate to the Project Folder

```bash
cd user-profile-card-generator
```

### 3. Create and Activate a Python Virtual Environment

**On Windows (PowerShell):**

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

> If PowerShell blocks script execution, run:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`
> and try activating again.

**On Windows (Command Prompt / CMD):**

```cmd
python -m venv venv
venv\Scripts\activate
```

**On macOS / Linux:**

```bash
python3 -m venv venv
source venv/bin/activate
```

Once activated, you should see `(venv)` at the start of your terminal prompt.

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the Flask Application

```bash
python app.py
```

*(Optional for development with auto-reload: `flask --app app run --debug`)*

### 6. Open in Your Browser

Visit the localhost URL shown in the terminal:

```text
http://127.0.0.1:5000
```

---

## API Endpoint Documentation

### `POST /profile`

Validates user profile data and returns the validated JSON object.

#### Example Request

- **URL:** `/profile`
- **Method:** `POST`
- **Header:** `Content-Type: application/json`

```json
{
  "name": "Pranitha",
  "bio": "Computer Science Enthusiast",
  "image_url": "https://example.com/profile.jpg"
}
```

#### Example Success Response (`200 OK`)

```json
{
  "label": "PROFILE CREATED",
  "message": "Profile created successfully!",
  "name": "Pranitha",
  "bio": "Computer Science Enthusiast",
  "image_url": "https://example.com/profile.jpg"
}
```

#### Example Error Response (`400 Bad Request`)

```json
{
  "error": "Please provide a valid HTTPS image URL.",
  "field": "image_url"
}
```

---

## Server-Side Validation Explanation

Even though the form includes helpful UX cues (like a live character counter and placeholder examples), frontend checks can always be bypassed. To keep the app reliable and secure, `app.py` validates every incoming `POST /profile` request:

1. **Valid JSON Body:** Rejects missing or malformed JSON payloads.
2. **String Type Checks:** Confirms `name`, `bio`, and `image_url` are strings.
3. **Full Name Required:** After trimming spaces, `name` must not be empty (`"Please enter your full name."`).
4. **Bio Required:** After trimming spaces, `bio` must not be empty (`"Bio is required."`).
5. **Bio Length Limit:** `bio` must not exceed `200` characters (`"Bio cannot exceed 200 characters."`).
6. **HTTPS Image URL:** `image_url` must not be empty, must start with `https://`, must include a valid host, and must not contain whitespace (`"Please provide a valid HTTPS image URL."`).

If any check fails, Flask immediately responds with HTTP status code **`400`** and a clear JSON error message.

---

## Safe HTML Text Rendering Explanation

When displaying user-provided text on a webpage, using `innerHTML` is dangerous because the browser interprets HTML tags and scripts (which can cause Cross-Site Scripting / XSS vulnerabilities).

This application prevents that by:

1. **Preserving literal text on the backend:** `app.py` trims outer whitespace without mangling characters, returning the validated string verbatim.
2. **Using `document.createElement()` and `textContent` on the frontend:** `script.js` inserts `serverData.name`, `serverData.bio`, and `serverData.label` using `.textContent`, never `innerHTML`.

For example, if a user enters:

```text
<b>hi</b>
```

the browser displays **`<b>hi</b>`** literally as plain text rather than rendering bold HTML.

---

## Screenshots

### 1. Successful Profile Card
![Successful Profile Card](screenshots/successful-profile-card.png)
*Placeholder: Replace with a screenshot showing a valid submission and the generated profile card.*

### 2. Invalid Form Submission
![Invalid Form Submission](screenshots/invalid-form-submission.png)
*Placeholder: Replace with a screenshot showing a Flask 400 validation error message.*

---

## Testing Checklist

- **Valid submission:** Returns HTTP `200` and renders the profile card from Flask's JSON response.
- **Empty name:** Returns HTTP `400` with `"Please enter your full name."`.
- **Empty bio:** Returns HTTP `400` with `"Bio is required."`.
- **Bio longer than 200 characters:** Returns HTTP `400` with `"Bio cannot exceed 200 characters."`.
- **HTTP (non-HTTPS) image URL:** Returns HTTP `400` with `"Please provide a valid HTTPS image URL."`.
- **HTML input (`<b>hi</b>`):** Renders literally as `<b>hi</b>` without bold formatting or script execution.
- **Broken HTTPS image URL:** Falls back gracefully to a styled initials avatar with an explanatory note.
