import { collection, getDocs, orderBy, query } from "firebase/firestore";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { db } from "../../firebaseConfig";

type FeelLog = {
  id: string;
  mood: string;
  body: string;
  analysis: string;
  createdAt: { seconds: number; nanoseconds: number };
};

export default function Home() {
  const [logs, setLogs] = useState<FeelLog[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const q = query(collection(db, "feelLogs"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const data: FeelLog[] = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...(doc.data() as Omit<FeelLog, "id">),
        }));

        setLogs(data);

        const parsed = data
          .map((log) => {
            const match = String(log.analysis).match(/バランス指数[:：]\s*(\d+)/);
            if (!match) return null;
            const value = parseInt(match[1]);
            let color = "#34c759"; // 緑
            if (value < 40) color = "#ff3b30"; // 赤
            else if (value < 70) color = "#ffcc00"; // 黄

            return {
              date: new Date(log.createdAt.seconds * 1000)
                .toLocaleDateString("ja-JP")
                .slice(5),
              value,
              color,
            };
          })
          .filter((v) => v !== null)
          .reverse();

        setChartData(parsed);
      } catch (error) {
        console.error("Firestore取得エラー:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  if (loading) return <ActivityIndicator style={{ marginTop: 50 }} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>📊 心身バランスの推移</Text>

      {chartData.length > 0 ? (
        <View style={{ height: 250, width: "100%" }}>
          <ResponsiveContainer>
            <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              {/* 各点の状態ごとに色を変える */}
              {chartData.map((point, index) => (
                <Line
                  key={index}
                  type="monotone"
                  data={[point, chartData[index + 1]].filter(Boolean)}
                  dataKey="value"
                  stroke={point.color}
                  strokeWidth={3}
                  dot={{ r: 5, fill: point.color }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </View>
      ) : (
        <Text>まだAI分析データがありません。</Text>
      )}

      <Text style={styles.subTitle}>📅 心身ログ一覧</Text>

      {logs.length === 0 ? (
        <Text>まだ記録がありません。</Text>
      ) : (
        logs.map((log) => (
          <View key={log.id} style={styles.card}>
            <Text style={styles.date}>
              {new Date(log.createdAt.seconds * 1000).toLocaleString()}
            </Text>
            <Text>感情：{log.mood}</Text>
            <Text>体調：{log.body}</Text>
            <Text style={styles.analysis}>{log.analysis}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
  },
  subTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginVertical: 20,
  },
  card: {
    backgroundColor: "#f0f8ff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },
  date: {
    fontSize: 12,
    color: "#555",
    marginBottom: 5,
  },
  analysis: {
    marginTop: 5,
    color: "#333",
  },
});
