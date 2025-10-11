// app/(tabs)/FeelBody.tsx
import { addDoc, collection } from "firebase/firestore";
import React, { useState } from "react";
import { Button, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { db } from "../../firebaseConfig";
import { analyzeMoodAndBody } from "../../services/openaiService";

export default function FeelBody() {
  const [mood, setMood] = useState("");
  const [body, setBody] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAnalyzeAndSave = async () => {
    if (!mood || !body) return alert("感情と体調を入力してください。");
    setLoading(true);

    const aiResult = await analyzeMoodAndBody(mood, body);
    setAnalysis(aiResult);

    await addDoc(collection(db, "feelLogs"), {
      mood,
      body,
      analysis: aiResult,
      createdAt: new Date(),
    });

    setLoading(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>🧠 FeelBody</Text>

      <TextInput
        style={styles.input}
        placeholder="今日の感情（例：リラックス・イライラなど）"
        value={mood}
        onChangeText={setMood}
      />
      <TextInput
        style={styles.input}
        placeholder="今日の体調（例：頭痛・肩こりなど）"
        value={body}
        onChangeText={setBody}
      />

      <Button title="AIで分析＆保存" onPress={handleAnalyzeAndSave} disabled={loading} />

      {analysis ? (
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>💬 AI分析結果</Text>
          <Text>{analysis}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
    flexGrow: 1,
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    width: "100%",
    padding: 10,
    marginBottom: 10,
  },
  resultBox: {
    marginTop: 20,
    padding: 15,
    backgroundColor: "#eaf6ff",
    borderRadius: 10,
    width: "100%",
  },
  resultTitle: {
    fontWeight: "bold",
    marginBottom: 8,
  },
});
