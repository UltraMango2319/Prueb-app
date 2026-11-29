import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';

// Add the required scopes for Google Drive AppData access
const SCOPES = [
  'profile',
  'email',
  'https://www.googleapis.com/auth/drive.appdata'
];

export const initGoogleAuth = () => {
  GoogleAuth.initialize({
    clientId: '654003358818-nueosekigtm6e8pfsuufj7i7s0am8i4l.apps.googleusercontent.com',
    scopes: SCOPES,
    grantOfflineAccess: true,
  });
};

export const signInWithGoogle = async () => {
  if (localStorage.getItem('mock') === 'true') {
    return {
      authentication: {
        accessToken: "mock-access-token"
      },
      email: "mockuser@example.com",
      imageUrl: ""
    };
  }
  try {
    const user = await GoogleAuth.signIn();
    return user;
  } catch (error) {
    console.error("Google Sign-in failed:", error);
    throw error;
  }
};

export const signOutFromGoogle = async () => {
  try {
    await GoogleAuth.signOut();
  } catch (error) {
    console.error("Google Sign-out failed:", error);
  }
};

/**
 * Uploads app data (clothes, models, outfits) as a JSON file to the hidden appDataFolder in Google Drive.
 * We store it as a single backup payload.
 */
export const syncDataToDrive = async (accessToken: string, appData: any) => {
  if (localStorage.getItem('mock') === 'true') {
    localStorage.setItem('mock_google_drive_backup', JSON.stringify(appData));
    return true;
  }
  try {
    // 1. Check if a backup file already exists in appDataFolder
    let fileIdToUpdate = null;
    const query = encodeURIComponent("name = 'pruebatelo_backup.json'");
    const listUrl = `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${query}`;
    const listRes = await fetch(listUrl, {
      headers: { Authorization: "Bearer " + accessToken }
    });

    if (listRes.ok) {
      const listData = await listRes.json();
      if (listData.files && listData.files.length > 0) {
        fileIdToUpdate = listData.files[0].id;
      }
    }

    // 2. Upload or Update the file
    let uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
    let method = 'POST';

    if (fileIdToUpdate) {
      uploadUrl = "https://www.googleapis.com/upload/drive/v3/files/" + fileIdToUpdate + "?uploadType=multipart";
      method = 'PATCH';
    }

    // Construct a standard multipart/related request body
    const boundary = '-------314159265358979323846';
    const delimiter = `\r\n--${boundary}\r\n`;
    const closeDelimiter = `\r\n--${boundary}--`;

    const metadata = {
      name: 'pruebatelo_backup.json',
      // parents is only allowed/needed for file creation (POST)
      ...(fileIdToUpdate ? {} : { parents: ['appDataFolder'] })
    };

    const metadataPart = 
      `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
      JSON.stringify(metadata);

    const mediaPart = 
      `Content-Type: application/json\r\n\r\n` +
      JSON.stringify(appData);

    const multipartBody = 
      delimiter +
      metadataPart +
      delimiter +
      mediaPart +
      closeDelimiter;

    const bodyBlob = new Blob([multipartBody], { type: `multipart/related; boundary=${boundary}` });

    const uploadRes = await fetch(uploadUrl, {
      method: method,
      headers: {
        Authorization: "Bearer " + accessToken,
        "Content-Type": `multipart/related; boundary=${boundary}`
      },
      body: bodyBlob
    });

    if (!uploadRes.ok) {
      const errText = await uploadRes.text();
      console.error("Google Drive upload API failed:", errText);
      throw new Error("Failed to upload backup to Google Drive: " + errText);
    }

    return true;
  } catch (error) {
    console.error("Sync to Drive Error:", error);
    throw error;
  }
};

/**
 * Downloads the backup from Google Drive's hidden appDataFolder.
 */
export const downloadDataFromDrive = async (accessToken: string) => {
  if (localStorage.getItem('mock') === 'true') {
    const data = localStorage.getItem('mock_google_drive_backup');
    if (!data) return null;
    return JSON.parse(data);
  }
  try {
    // 1. Find the file
    const query = encodeURIComponent("name = 'pruebatelo_backup.json'");
    const listUrl = `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${query}`;
    const listRes = await fetch(listUrl, {
      headers: { Authorization: "Bearer " + accessToken }
    });

    if (!listRes.ok) {
      throw new Error("Failed to search Drive");
    }

    const listData = await listRes.json();
    if (!listData.files || listData.files.length === 0) {
      return null; // No backup found
    }

    const fileId = listData.files[0].id;

    // 2. Download the file contents
    const downloadUrl = "https://www.googleapis.com/drive/v3/files/" + fileId + "?alt=media";
    const downloadRes = await fetch(downloadUrl, {
      headers: { Authorization: "Bearer " + accessToken }
    });

    if (!downloadRes.ok) {
      throw new Error("Failed to download backup data");
    }

    const appData = await downloadRes.json();
    return appData;
  } catch (error) {
    console.error("Download from Drive Error:", error);
    throw error;
  }
};
