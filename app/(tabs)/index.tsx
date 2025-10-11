import { getApps, initializeApp } from "firebase/app"; // Firebase SDK
import { collection, getDocs, getFirestore } from "firebase/firestore"; // Firestore接続
import React, { useEffect, useState } from "react";
import { Button, StyleSheet, Text, View } from "react-native";
import firebaseConfig from "../../firebaseConfig"; // ← プロジェクト直下にある設定ファイル

export default function HomeScreen() {
  const [message, setMessage] = useState("Firebase未接続");

  useEffect(() => {
    try {
      // Firebaseアプリが未初期化なら初期化
      if (getApps().length === 0) {
        initializeApp(firebaseConfig);
      }
      setMessage("✅ Firebase接続成功！");
    } catch (error) {
      console.error("Firebase接続エラー:", error);
      setMessage("❌ Firebase接続失敗");
    }
  }, []);

  // Firestoreテスト（任意）
  const testFirestore = async () => {
    try {
      const db = getFirestore();
      const snapshot = await getDocs(collection(db, "test")); // ← Firestoreに "test" コレクションを作成しておくとOK
      console.log("📚 Firestore Documents:", snapshot.docs.map((doc) => doc.data()));
      alert("Firestoreからデータ取得成功（ログに出力）");
    } catch (err) {
      console.error(err);
      alert("Firestore接続エラー");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hello Expo + Firebase 🔥</Text>
      <Text style={styles.status}>{message}</Text>
      <Button title="Firestore接続テスト" onPress={testFirestore} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  status: {
    fontSize: 18,
    marginBottom: 20,
  },
});
