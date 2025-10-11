// 必要なライブラリをインポート
const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin'); // Firebase Admin SDKをインポート

const app = express();
const PORT = 3001;

// ▼▼▼▼▼ ここからFirebase接続設定 ▼▼▼▼▼

// 1. 秘密鍵ファイルを読み込む (ファイルパスはご自身の環境に合わせてください)
const serviceAccount = require("./secrets/this-is-test-c8a98-firebase-adminsdk-fbsvc-2fa76d8801.json");

// 2. Firebaseの初期化
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

// 3. Firestoreを操作するためのオブジェクトを取得
const db = admin.firestore();

// ▲▲▲▲▲ ここまでFirebase接続設定 ▲▲▲▲▲

app.use(cors());

// '/api/texts' にリクエストが来たら、Firestoreからデータを取得して返す
app.get('/api/texts', async (req, res) => {
    try {
        // 'sentences'コレクションのすべてのドキュメントを取得
        const sentencesSnapshot = await db.collection('sentences').get();

        // 取得したデータをフロントで使いやすい形（文字列の配列）に加工
        const sentences = sentencesSnapshot.docs.map(doc => {
            return doc.data().text; // 各ドキュメントの'text'フィールドを返す
        });

        // 加工したデータをJSON形式でフロントに返す
        res.json(sentences);

    } catch (error) {
        console.error("データ取得中にエラーが発生しました:", error);
        res.status(500).send("サーバーエラー");
    }
});

app.listen(PORT, () => {
    console.log(`バックエンドサーバーが http://localhost:${PORT} で起動しました`);
});