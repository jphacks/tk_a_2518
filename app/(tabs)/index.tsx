import { addDoc, collection, getDocs } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { Button, FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { db } from "../../firebaseConfig"; // パスはfirebaseConfig.tsの位置に合わせてください

export default function FirestoreExample() {
  const [notes, setNotes] = useState<string[]>([]);
  const [inputText, setInputText] = useState("");

  // Firestoreからデータを読み込み
  const fetchNotes = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "notes"));
      const fetchedNotes = querySnapshot.docs.map((doc) => doc.data().text);
      setNotes(fetchedNotes);
      console.log("📡 Firestoreから取得したデータ:", fetchedNotes);
    } catch (error) {
      console.error("❌ データ取得エラー:", error);
    }
  };

  // 新しいメモをFirestoreに追加
  const addNote = async () => {
    if (!inputText.trim()) return;
    try {
      await addDoc(collection(db, "notes"), { text: inputText });
      console.log("✅ 新しいメモを追加:", inputText);
      setInputText("");
      fetchNotes(); // 追加後に最新データを再取得
    } catch (error) {
      console.error("❌ データ追加エラー:", error);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📝 Firestoreメモアプリ</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="メモを入力..."
          value={inputText}
          onChangeText={setInputText}
        />
        <Button title="追加" onPress={addNote} />
      </View>

      <FlatList
        data={notes}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => <Text style={styles.noteItem}>・{item}</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f9f9f9",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 20,
  },
  inputContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    width: 200,
  },
  noteItem: {
    fontSize: 18,
    marginBottom: 10,
  },
});
