# 第 13 週習題：用 AI 與 minilib 學習 Lean 數學證明

## 一、學習目標

這次習題使用 AI 協助閱讀與撰寫 Lean 程式，並搭配 `lean-minilib` 學習形式化數學證明。我希望了解：

1. Lean 實際上證明了什麼。
2. `intro`、`exact`、`apply` 等 tactic 的作用。
3. 為什麼所有目標消失後，就代表證明完成。
4. AI 產生的證明為什麼仍然需要 Lean 驗證。

## 二、Lean 是什麼？

Lean 是一套程式語言，也是一套互動式定理證明器。一般的數學證明主要寫給人閱讀，有時會省略一些「顯然可知」的步驟；Lean 的證明則必須寫得足夠精確，讓電腦可以逐步檢查。

本次使用的 [lean-minilib](https://github.com/ccc-lean/lean-minilib/) 是一套精簡的 Lean 4 數學函式庫。它只使用 Lean core，不依賴大型的 Mathlib，內容包含邏輯、集合、數論、代數與分析等主題，因此適合用來觀察定義和定理的證明結構。

## 三、Lean 到底在證明什麼？

Lean 有一個重要觀念：

> 命題是一種型別，證明是屬於該型別的一個值。

例如：

```lean
theorem identity (P : Prop) : P → P := by
  intro h
  exact h
```

這個定理的命題是 `P → P`，意思是：「如果 `P` 成立，那麼 `P` 成立。」

證明開始時，目標是：

```text
⊢ P → P
```

執行 `intro h`，代表先假設 `P` 成立，並將這個證據命名為 `h`。此時證明狀態變成：

```text
P : Prop
h : P
⊢ P
```

現在 Lean 要求我們提供 `P` 的證明，而已知條件中剛好有 `h : P`，所以可以寫：

```lean
exact h
```

`exact h` 是把證明 `h` 交給 Lean。因為 `h` 的型別正好是目標要求的 `P`，所以目標完成。

## 四、為什麼目標消失就算證明完畢？

Lean 會把待證明的命題顯示成「目標」（goal）。證明的工作就是為每一個目標提供型別正確的證明。

可以把證明狀態理解成：

```text
已知條件（local context）
────────────────────────
尚未完成的目標（goal）
```

每執行一個 tactic，Lean 就會改變證明狀態。有些 tactic 會加入已知條件，有些會將一個大目標拆成數個小目標，也有些會直接完成目標。

當所有目標都消失時，代表 Lean 已經為原命題構造出完整的證明項。接著 Lean 的核心檢查器還會檢查這個證明項的型別。只有證明項的型別與原命題完全相符，定理才會被接受。

因此，證明完成不是因為「程式看起來合理」，而是因為：

> Lean 已經找到並檢查了一個型別與待證命題完全相符的證明物件。

## 五、幾個基本的邏輯證明

### 1. 證明蘊涵

```lean
theorem keep_left (P Q : Prop) : P → Q → P := by
  intro hP
  intro hQ
  exact hP
```

這個定理表示：如果 `P` 成立，而且 `Q` 成立，那麼 `P` 成立。

兩次 `intro` 後，證明狀態是：

```text
hP : P
hQ : Q
⊢ P
```

因為已有 `hP : P`，所以 `exact hP` 可以完成證明。雖然 `hQ` 沒有用到，但不影響證明；目標只要求我們提供 `P`。

### 2. 證明「而且」

```lean
theorem and_swap (P Q : Prop) : P ∧ Q → Q ∧ P := by
  intro h
  constructor
  · exact h.right
  · exact h.left
```

這個定理證明 `P ∧ Q` 可以交換成 `Q ∧ P`。

`intro h` 之後，我們得到 `h : P ∧ Q`。`constructor` 會將目標 `Q ∧ P` 拆成兩個子目標：

```text
⊢ Q
⊢ P
```

其中 `h.right` 是 `Q` 的證明，`h.left` 是 `P` 的證明。兩個子目標都解決後，整個 `Q ∧ P` 就證明完成。

### 3. 使用已有的條件

```lean
theorem implication_chain
    (P Q R : Prop)
    (hPQ : P → Q)
    (hQR : Q → R)
    (hP : P) : R := by
  apply hQR
  apply hPQ
  exact hP
```

這裡已知：

```text
hPQ : P → Q
hQR : Q → R
hP  : P
```

目標是 `R`。執行 `apply hQR` 後，Lean 知道只要先證明 `Q` 就能得到 `R`，所以目標變成 `Q`。再執行 `apply hPQ`，目標變成 `P`。最後已有 `hP : P`，因此使用 `exact hP` 完成證明。

這就是數學中的連鎖推論：

```text
P → Q
Q → R
P
─────
R
```

## 六、等式的證明

Lean 也能驗證具體的計算：

```lean
example : 2 + 3 = 5 := by
  rfl
```

`rfl` 是反身性（reflexivity）的證明。Lean 根據自然數與加法的定義計算 `2 + 3`，化簡後目標相當於：

```text
5 = 5
```

任何值都等於自己，因此 `rfl` 可以完成證明。這不是只比對畫面上的文字，而是 Lean 依照定義化簡後，確認等式左右兩邊相同。

## 七、常見 tactic 的意義

| Tactic | 作用 |
| --- | --- |
| `intro h` | 引入蘊涵或全稱命題的條件，並命名為 `h` |
| `exact h` | 直接提供型別符合目前目標的證明 |
| `apply h` | 套用定理或假設，將目標轉換成它所需要的前提 |
| `constructor` | 依照命題的建構方式將目標拆成數個子目標 |
| `rfl` | 證明經定義化簡後左右相同的等式 |

Tactic 可以看成「幫助我們建造證明的指令」。它不會降低 Lean 的檢查標準，只是用比較方便的方式產生最後的證明項。

## 八、AI 在證明中的角色

AI 可以協助：

- 解釋 Lean 的錯誤訊息。
- 建議可以使用的 tactic。
- 將一般數學敘述改寫成 Lean 定理。
- 提供證明草稿。
- 說明每一步如何改變證明目標。

但是 AI 也可能產生不存在的定理名稱、錯誤語法，或不適用於目前版本的寫法。因此，不能因為 AI 說證明正確，就直接認定證明成立。

真正負責驗證的是 Lean。只有程式通過 Lean 的型別檢查，而且沒有未完成的目標，才能算是形式化證明完成。

## 九、為什麼不能用 `sorry` 當作完成？

Lean 允許使用 `sorry` 暫時跳過證明：

```lean
theorem unfinished (P : Prop) : P := by
  sorry
```

這不表示 Lean 已經推導出 `P`，而是要求 Lean 暫時相信這裡有一個證明。因此，`sorry` 適合在開發過程中先保留尚未完成的部分，但不能當作正式證明。

一份真正完成的 Lean 證明應該：

- 沒有未解決的目標。
- 沒有使用 `sorry`。
- 使用的定義與定理都存在。
- `.lean` 檔可以成功編譯。
- 產生的證明項可以通過 Lean 核心檢查。

`lean-minilib` 專案也重視公理透明性，會檢查定理使用的公理，並避免把含有 `sorry` 的內容當成正式成果。

## 十、學習心得與結論

這次學習後，我理解 Lean 證明的重點不只是背誦 tactic，而是隨時觀察：

1. 現在有哪些已知條件？
2. 目前還要證明什麼目標？
3. 哪個定義、假設或定理可以產生目標需要的證明？

一般數學證明和 Lean 證明的想法其實相同，都是從已知條件推導結論。不同的是 Lean 要求每一步都符合精確的型別規則，不能依靠含糊的敘述或省略關鍵推理。

當 tactic 執行完、所有目標消失時，代表我們已經構造出完整的證明項；當這個證明項再通過 Lean 核心的型別檢查時，才是真正的「證明完畢」。

AI 可以幫助我尋找證明方向和理解程式，但最後仍要由 Lean 驗證。因此，我認為這種學習方式同時結合了 AI 的輔助能力，以及形式化驗證的可靠性。

## 參考資料

1. [lean-minilib GitHub](https://github.com/ccc-lean/lean-minilib/)
2. [minilib 書：Logic](https://ccc-lean.github.io/lean-minilib-books/book/html/Logic.html)（版本較舊）
3. [用 Lean 學 AI 數學證明](https://cccbook.github.io/cccbook2026/%E9%9B%BB%E8%85%A6/%E6%95%B8%E5%AD%B8/%E7%94%A8Lean%E5%AD%B8AI%E6%95%B8%E5%AD%B8%E8%AD%89%E6%98%8E/)
4. [用 Lean 學數學](https://cccbook.github.io/cccbook2026/%E9%9B%BB%E8%85%A6/%E6%95%B8%E5%AD%B8/%E7%94%A8Lean%E5%AD%B8%E6%95%B8%E5%AD%B8/)
