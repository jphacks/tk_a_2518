import React, { useState, useEffect } from 'react';
import './index.css'; // CSSファイルをインポート

// レーベンシュタイン距離を計算する関数
// この関数はバックエンドやAPIとは無関係なので、フロントエンドに残しておきます。
function calculateLevenshteinDistance(a, b) {
    const matrix = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(null));
    for (let i = 0; i <= a.length; i++) { matrix[0][i] = i; }
    for (let j = 0; j <= b.length; j++) { matrix[j][0] = j; }
    for (let j = 1; j <= b.length; j++) {
        for (let i = 1; i <= a.length; i++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[j][i] = Math.min(
                matrix[j][i - 1] + 1,      // 削除
                matrix[j - 1][i] + 1,      // 挿入
                matrix[j - 1][i - 1] + cost // 置換
            );
        }
    }
    return matrix[b.length][a.length];
}


// --- Reactコンポーネント本体 ---

function App() {
    // --- Stateの定義 ---
    const [originalText, setOriginalText] = useState('サーバーからお題を取得中...');
    const [inputText, setInputText] = useState('');
    const [resultText, setResultText] = useState('入力してボタンを押してください。');
    const [allSentences, setAllSentences] = useState([]); // サーバーから取得した全お題を保持するState

    // --- 新しいお題をランダムにセットする関数 ---
    const setNewSentence = () => {
        // allSentencesにデータがなければ何もしない
        if (allSentences.length > 0) {
            const randomIndex = Math.floor(Math.random() * allSentences.length);
            setOriginalText(allSentences[randomIndex]);
            setInputText(''); // 入力欄をリセット
            setResultText('入力してボタンを押してください。'); // 結果表示をリセット
        }
    };

    // --- 副作用フック (useEffect) ---

    // 1. コンポーネントが最初に描画されたときに、バックエンドからお題リストを取得する
    useEffect(() => {
        // バックエンドサーバーのURLを指定してデータを取得
        fetch('http://localhost:3001/api/texts')
            .then(response => {
                // レスポンスが正常かチェック
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                return response.json();
            })
            .then(data => {
                // 取得した全お題をStateに保存
                setAllSentences(data);
            })
            .catch(error => {
                // エラーが発生した場合の処理
                console.error('お題の取得に失敗しました:', error);
                setOriginalText('お題の取得に失敗しました。バックエンドサーバーが起動しているか確認してください。');
            });
    }, []); // 第2引数の配列が空なので、このuseEffectは初回マウント時のみ実行される

    // 2. allSentences Stateが更新されたら（＝データ取得が完了したら）、最初のお題をセットする
    useEffect(() => {
        if (allSentences.length > 0) {
            setNewSentence();
        }
    }, [allSentences]); // allSentencesが変更されたときにだけ、このuseEffectが実行される


    // --- イベントハンドラの定義 ---

    // 「一致率を調べる」ボタンがクリックされたときの処理
    const handleSubmit = () => {
        if (!inputText.trim()) {
            setResultText("何か入力してください。");
            return;
        }

        const distance = calculateLevenshteinDistance(originalText, inputText);
        const maxLength = Math.max(originalText.length, inputText.length);
        const similarity = Math.max(0, (1 - distance / maxLength) * 100).toFixed(2);

        setResultText(`一致率は ${similarity}% です。`);
    };

    // 「もう一度挑戦」ボタンがクリックされたときの処理
    const handleNewChallenge = () => {
        setNewSentence();
    };

    // --- JSX (画面の描画) ---
    return (
        <div className="container">
            <h1>文章一致率チェッカー (React版)</h1>

            <h2>お題</h2>
            <p id="original-text">{originalText}</p>

            <h2>あなたの回答</h2>
            <textarea
                id="input-text"
                rows="5"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
            />
            <br /><br />
            <div className="button-group">
                <button id="submit-button" onClick={handleSubmit}>
                    一致率を調べる
                </button>
                <button id="new-challenge-button" onClick={handleNewChallenge}>
                    もう一度挑戦
                </button>
            </div>

            <h2>結果</h2>
            <p id="result">{resultText}</p>
        </div>
    );
}

export default App;