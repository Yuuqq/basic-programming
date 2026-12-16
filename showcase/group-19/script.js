// 全局变量
let canvas, ctx;
let currentFunction = '';
let parameters = {};
let parameterValues = {};

// 动画相关变量
let animationStates = {}; // 存储每个参数的动画状态
let animationFrameId = null; // 动画帧ID
let animationSpeed = 0.05; // 动画速度（每帧增加的值）

// 坐标系类型
let coordinateSystem = 'cartesian'; // 'cartesian', 'polar' 或 'bipolar'

// 缩放级别
let zoomLevel = 1.0; // 默认缩放级别

// 坐标浮窗
let coordinateTooltip = null;
let currentSnapPoint = null; // 跟踪当前吸附点

// 长按缩放控制
let zoomIntervalId = null;

// 设置相关
let currentLanguage = 'zh';
let settings = {
    language: 'zh',
    fontSize: 16,
    bgColor: '#ffffff',
    curveColor: '#667eea',
    buttonColor: '#667eea',
    showAxisLabels: true,  // 是否显示坐标轴数字
    decimalPrecision: 2    // 小数精度（1-5位）
};

// 国际化文本
const i18n = {
    zh: {
        title: '📊 轻量级数学函数图像生成器',
        settings_title: '⚙️ 设置',
        language: '语言:',
        font_size: '字体大小:',
        bg_color: '背景颜色:',
        curve_color: '曲线颜色:',
        button_color: '按钮颜色:',
        reset_settings: '重置设置',
        function_label: '输入数学表达式 (使用 x 作为变量):',
        coordinate_label: '坐标系:',
        cartesian: '📊 直角坐标系',
        polar: '🌀 极坐标系',
        update_graph: '更新图像',
        reset_params: '重置参数',
        clear_canvas: '清空画布',
        play_all: '▶ 播放全部',
        pause_all: '⏸ 暂停全部',
        zoom_label: '图像缩放:',
        reset_zoom: '重置',
        usage_title: '使用说明:',
        usage_basic: '支持基本运算: +, -, *, /, ^ (幂)',
        usage_functions: '支持数学函数: sin, cos, tan, sqrt, log, exp, abs',
        usage_cartesian: '直角坐标系: 使用 x 作为变量，例如 a*x^2 + b*x + c',
        usage_polar: '极坐标系: 使用 theta 或 θ 作为变量，例如 a*sin(b*theta)',
        usage_bipolar: '双极坐标系: 使用 v 作为变量，例如 a*cos(b*v)，u = f(v) 映射到 (x,y)',
        usage_params: '使用字母作为参数 (如 a, b, c)，系统会自动识别并创建滑块',
        usage_edit: '点击参数数值可手动输入修改，滑块范围会自动调整为 [-输入值, +输入值]',
        usage_edit_html: '<strong>点击参数数值可手动输入修改</strong>，滑块范围会自动调整为 [-输入值, +输入值]',
        usage_play_html: '<strong>点击播放按钮 ▶</strong> 可自动播放参数变化，函数图像会实时更新',
        usage_multi_play_html: '<strong>支持多个参数同时播放</strong>，创造复杂的动态效果',
        usage_slider: '拖动滑块可实时调整参数值，观察函数图像变化',
        usage_play: '点击播放按钮 ▶ 可自动播放参数变化，函数图像会实时更新',
        usage_multi_play: '支持多个参数同时播放，创造复杂的动态效果',
        usage_play_all: '▶ 播放全部按钮 - 一键启动/暂停所有参数的动画',
        usage_zoom: '🔍+ / 🔍- 按钮 - 放大/缩小函数图像（20% - 500%）',
        tip_title: '💡 提示:',
        tip_content: '关闭浏览器页面不会自动停止服务器。<br>请在命令行窗口按 <strong>Ctrl+C</strong> 或关闭窗口来停止服务器。',
        examples_title: '快速示例 (点击加载):',
        example_quadratic: '二次函数: a*x^2 + b*x + c',
        example_sine: '正弦函数: a*sin(b*x) + c',
        example_gaussian: '高斯函数: a*exp(-b*x^2)',
        example_logarithmic: '对数函数: a*log(b*x) + c',
        example_composite: '复合函数: sin(a*x)*cos(b*x)',
        polar_examples: '极坐标系示例 (切换到极坐标后使用):',
        example_archimedes: '阿基米德螺线: a*theta',
        example_rose: '玫瑰曲线: a*sin(b*theta)',
        example_cardioid: '心形线: a*(1 + b*cos(theta))',
        example_log_spiral: '对数螺线: a*exp(b*theta)',
        bipolar: '🌐 双极坐标系',
        bipolar_examples: '双极坐标系示例 (切换到双极坐标后使用):',
        example_harmonic: '调和曲线: a*cos(b*v)',
        example_sine_mod: '正弦调制: a*sin(b*v)',
        example_cosh: '双曲余弦: a*cosh(v)',
        example_linear: '线性增长: a*v',
        save_load_title: '💾 保存与读取',
        save_to_file: '💾 保存到文件',
        load_from_file: '📂 从文件读取',
        drop_zone: '📥 拖拽JSON文件到此处',
        show_axis_labels: '显示坐标轴数字:',
        decimal_precision: '小数精度:',
        speed_label: '速度:',
        enter_expression: '请输入数学表达式'
    },
    en: {
        title: '📊 Lightweight Math Function Plotter',
        settings_title: '⚙️ Settings',
        language: 'Language:',
        font_size: 'Font Size:',
        bg_color: 'Background Color:',
        curve_color: 'Curve Color:',
        button_color: 'Button Color:',
        reset_settings: 'Reset Settings',
        function_label: 'Enter math expression (use x as variable):',
        coordinate_label: 'Coordinate System:',
        cartesian: '📊 Cartesian',
        polar: '🌀 Polar',
        update_graph: 'Update Graph',
        reset_params: 'Reset Parameters',
        clear_canvas: 'Clear Canvas',
        play_all: '▶ Play All',
        pause_all: '⏸ Pause All',
        zoom_label: 'Zoom:',
        reset_zoom: 'Reset',
        usage_title: 'Instructions:',
        usage_basic: 'Support basic operations: +, -, *, /, ^ (power)',
        usage_functions: 'Support math functions: sin, cos, tan, sqrt, log, exp, abs',
        usage_cartesian: 'Cartesian: Use x as variable, e.g. a*x^2 + b*x + c',
        usage_polar: 'Polar: Use theta or θ as variable, e.g. a*sin(b*theta)',
        usage_bipolar: 'Bipolar: Use v as variable, e.g. a*cos(b*v), u = f(v) maps to (x,y)',
        usage_params: 'Use letters as parameters (e.g. a, b, c), system will auto-create sliders',
        usage_edit: 'Click parameter value to edit, slider range auto-adjusts to [-input, +input]',
        usage_edit_html: '<strong>Click parameter value to edit</strong>, slider range auto-adjusts to [-input, +input]',
        usage_play_html: '<strong>Click play button ▶</strong> to auto-animate parameter changes',
        usage_multi_play_html: '<strong>Support multiple parameters playing simultaneously</strong>, create complex dynamic effects',
        usage_slider: 'Drag slider to adjust parameter in real-time',
        usage_play: 'Click play button ▶ to auto-animate parameter changes',
        usage_multi_play: 'Support multiple parameters playing simultaneously',
        usage_play_all: '▶ Play All Button - Start/Pause all parameter animations',
        usage_zoom: '🔍+ / 🔍- Buttons - Zoom in/out function graph (20% - 500%)',
        tip_title: '💡 Tip:',
        tip_content: 'Closing the browser page will not stop the server.<br>Please press <strong>Ctrl+C</strong> in the terminal or close the window to stop the server.',
        examples_title: 'Quick Examples (click to load):',
        example_quadratic: 'Quadratic: a*x^2 + b*x + c',
        example_sine: 'Sine Function: a*sin(b*x) + c',
        example_gaussian: 'Gaussian: a*exp(-b*x^2)',
        example_logarithmic: 'Logarithmic: a*log(b*x) + c',
        example_composite: 'Composite: sin(a*x)*cos(b*x)',
        polar_examples: 'Polar Coordinate Examples (switch to polar first):',
        example_archimedes: 'Archimedes Spiral: a*theta',
        example_rose: 'Rose Curve: a*sin(b*theta)',
        example_cardioid: 'Cardioid: a*(1 + b*cos(theta))',
        example_log_spiral: 'Logarithmic Spiral: a*exp(b*theta)',
        bipolar: '🌐 Bipolar',
        bipolar_examples: 'Bipolar Coordinate Examples (switch to bipolar first):',
        example_harmonic: 'Harmonic Curve: a*cos(b*v)',
        example_sine_mod: 'Sine Modulation: a*sin(b*v)',
        example_cosh: 'Hyperbolic Cosine: a*cosh(v)',
        example_linear: 'Linear Growth: a*v',
        save_load_title: '💾 Save & Load',
        save_to_file: '💾 Save to File',
        load_from_file: '📂 Load from File',
        drop_zone: '📥 Drop JSON file here',
        show_axis_labels: 'Show Axis Labels:',
        decimal_precision: 'Decimal Precision:',
        speed_label: 'Speed:',
        enter_expression: 'Please enter a mathematical expression'
    },
    // 法文 Français
    fr: {
        title: '📊 Traceur de Fonctions Mathématiques Léger',
        settings_title: '⚙️ Paramètres',
        language: 'Langue:',
        font_size: 'Taille de Police:',
        bg_color: 'Couleur de Fond:',
        curve_color: 'Couleur de Courbe:',
        button_color: 'Couleur de Bouton:',
        reset_settings: 'Réinitialiser',
        function_label: 'Entrez l\'expression mathématique (utiliser x comme variable):',
        coordinate_label: 'Système de Coordonnées:',
        cartesian: '📊 Cartésien',
        polar: '🌀 Polaires',
        update_graph: 'Mettre à Jour',
        reset_params: 'Réinitialiser Paramètres',
        clear_canvas: 'Effacer le Canevas',
        play_all: '▶ Tout Lire',
        pause_all: '⏸ Tout Pause',
        zoom_label: 'Zoom:',
        reset_zoom: 'Réinitialiser',
        usage_title: 'Instructions:',
        usage_basic: 'Opérations de base: +, -, *, /, ^ (puissance)',
        usage_functions: 'Fonctions: sin, cos, tan, sqrt, log, exp, abs',
        usage_cartesian: 'Cartésien: Utiliser x, ex: a*x^2 + b*x + c',
        usage_polar: 'Polaires: Utiliser theta ou θ, ex: a*sin(b*theta)',
        usage_bipolar: 'Bipolaire: Utiliser v, ex: a*cos(b*v), u = f(v)',
        usage_params: 'Lettres comme paramètres (a, b, c), création auto de curseurs',
        usage_edit: 'Cliquer pour modifier, ajustement auto [-valeur, +valeur]',
        usage_edit_html: '<strong>Cliquez pour modifier</strong>, ajustement auto [-valeur, +valeur]',
        usage_play_html: '<strong>Bouton ▶</strong> pour animer les paramètres',
        usage_multi_play_html: '<strong>Plusieurs paramètres</strong> en lecture simultanée',
        usage_slider: 'Glisser pour ajuster en temps réel',
        usage_play: 'Bouton ▶ pour animer',
        usage_multi_play: 'Lecture simultanée supportée',
        usage_play_all: '▶ Tout Lire - Démarrer/Pause toutes animations',
        usage_zoom: '🔍+ / 🔍- - Zoom avant/arrière (20% - 500%)',
        tip_title: '💡 Astuce:',
        tip_content: 'Fermer le navigateur n\'arrête pas le serveur.<br>Appuyez sur <strong>Ctrl+C</strong> dans le terminal.',
        examples_title: 'Exemples Rapides (cliquer pour charger):',
        example_quadratic: 'Quadratique: a*x^2 + b*x + c',
        example_sine: 'Sinus: a*sin(b*x) + c',
        example_gaussian: 'Gaussienne: a*exp(-b*x^2)',
        example_logarithmic: 'Logarithmique: a*log(b*x) + c',
        example_composite: 'Composite: sin(a*x)*cos(b*x)',
        polar_examples: 'Exemples Polaires (passer en polaire d\'abord):',
        example_archimedes: 'Spirale d\'Archimède: a*theta',
        example_rose: 'Courbe en Rose: a*sin(b*theta)',
        example_cardioid: 'Cardioïde: a*(1 + b*cos(theta))',
        example_log_spiral: 'Spirale Logarithmique: a*exp(b*theta)',
        bipolar: '🌐 Bipolaire',
        bipolar_examples: 'Exemples Bipolaires (passer en bipolaire d\'abord):',
        example_harmonic: 'Courbe Harmonique: a*cos(b*v)',
        example_sine_mod: 'Modulation Sinus: a*sin(b*v)',
        example_cosh: 'Cosinus Hyperbolique: a*cosh(v)',
        example_linear: 'Croissance Linéaire: a*v',
        save_load_title: '💾 Sauver & Charger',
        save_to_file: '💾 Sauver Fichier',
        load_from_file: '📂 Charger Fichier',
        drop_zone: '📥 Glisser JSON ici',
        show_axis_labels: 'Afficher Étiquettes Axes:',
        decimal_precision: 'Précision Décimale:',
        speed_label: 'Vitesse:',
        enter_expression: 'Veuillez entrer une expression mathématique'
    },
    // 德文 Deutsch
    de: {
        title: '📊 Leichter Mathematik-Funktionsplotter',
        settings_title: '⚙️ Einstellungen',
        language: 'Sprache:',
        font_size: 'Schriftgröße:',
        bg_color: 'Hintergrundfarbe:',
        curve_color: 'Kurvenfarbe:',
        button_color: 'Buttonfarbe:',
        reset_settings: 'Zurücksetzen',
        function_label: 'Mathematischen Ausdruck eingeben (x als Variable):',
        coordinate_label: 'Koordinatensystem:',
        cartesian: '📊 Kartesisch',
        polar: '🌀 Polar',
        update_graph: 'Aktualisieren',
        reset_params: 'Parameter Zurücksetzen',
        clear_canvas: 'Leinwand Löschen',
        play_all: '▶ Alle Abspielen',
        pause_all: '⏸ Alle Pause',
        zoom_label: 'Zoom:',
        reset_zoom: 'Zurücksetzen',
        usage_title: 'Anleitung:',
        usage_basic: 'Grundoperationen: +, -, *, /, ^ (Potenz)',
        usage_functions: 'Funktionen: sin, cos, tan, sqrt, log, exp, abs',
        usage_cartesian: 'Kartesisch: x verwenden, z.B. a*x^2 + b*x + c',
        usage_polar: 'Polar: theta oder θ, z.B. a*sin(b*theta)',
        usage_bipolar: 'Bipolar: v verwenden, z.B. a*cos(b*v), u = f(v)',
        usage_params: 'Buchstaben als Parameter (a, b, c), automatische Slider',
        usage_edit: 'Klicken zum Bearbeiten, Bereich passt sich an [-Wert, +Wert]',
        usage_edit_html: '<strong>Klicken zum Bearbeiten</strong>, Bereich passt sich an',
        usage_play_html: '<strong>▶ Button</strong> für Parameteranimation',
        usage_multi_play_html: '<strong>Mehrere Parameter</strong> gleichzeitig',
        usage_slider: 'Slider ziehen für Echtzeitanpassung',
        usage_play: '▶ Button für Animation',
        usage_multi_play: 'Gleichzeitige Wiedergabe unterstützt',
        usage_play_all: '▶ Alle - Start/Pause aller Animationen',
        usage_zoom: '🔍+ / 🔍- - Rein/Rauszoomen (20% - 500%)',
        tip_title: '💡 Tipp:',
        tip_content: 'Browser schließen stoppt Server nicht.<br><strong>Strg+C</strong> im Terminal drücken.',
        examples_title: 'Schnellbeispiele (klicken zum Laden):',
        example_quadratic: 'Quadratisch: a*x^2 + b*x + c',
        example_sine: 'Sinus: a*sin(b*x) + c',
        example_gaussian: 'Gauß: a*exp(-b*x^2)',
        example_logarithmic: 'Logarithmus: a*log(b*x) + c',
        example_composite: 'Zusammengesetzt: sin(a*x)*cos(b*x)',
        polar_examples: 'Polar Beispiele (erst zu Polar wechseln):',
        example_archimedes: 'Archimedische Spirale: a*theta',
        example_rose: 'Rosenkurve: a*sin(b*theta)',
        example_cardioid: 'Kardioide: a*(1 + b*cos(theta))',
        example_log_spiral: 'Logarithmische Spirale: a*exp(b*theta)',
        bipolar: '🌐 Bipolar',
        bipolar_examples: 'Bipolar Beispiele (erst zu Bipolar wechseln):',
        example_harmonic: 'Harmonische Kurve: a*cos(b*v)',
        example_sine_mod: 'Sinusmodulation: a*sin(b*v)',
        example_cosh: 'Kosinus Hyperbolicus: a*cosh(v)',
        example_linear: 'Lineares Wachstum: a*v',
        save_load_title: '💾 Speichern & Laden',
        save_to_file: '💾 Datei Speichern',
        load_from_file: '📂 Datei Laden',
        drop_zone: '📥 JSON hierher ziehen',
        show_axis_labels: 'Achsenbeschriftung:',
        decimal_precision: 'Dezimalgenauigkeit:',
        speed_label: 'Tempo:',
        enter_expression: 'Bitte mathematischen Ausdruck eingeben'
    },
    // 俄文 Русский
    ru: {
        title: '📊 Легкий Построитель Математических Функций',
        settings_title: '⚙️ Настройки',
        language: 'Язык:',
        font_size: 'Размер Шрифта:',
        bg_color: 'Цвет Фона:',
        curve_color: 'Цвет Кривой:',
        button_color: 'Цвет Кнопки:',
        reset_settings: 'Сбросить',
        function_label: 'Введите математическое выражение (x как переменная):',
        coordinate_label: 'Система Координат:',
        cartesian: '📊 Декартова',
        polar: '🌀 Полярная',
        update_graph: 'Обновить',
        reset_params: 'Сбросить Параметры',
        clear_canvas: 'Очистить Холст',
        play_all: '▶ Воспр. Все',
        pause_all: '⏸ Пауза Все',
        zoom_label: 'Масштаб:',
        reset_zoom: 'Сбросить',
        usage_title: 'Инструкции:',
        usage_basic: 'Базовые операции: +, -, *, /, ^ (степень)',
        usage_functions: 'Функции: sin, cos, tan, sqrt, log, exp, abs',
        usage_cartesian: 'Декартова: x, например a*x^2 + b*x + c',
        usage_polar: 'Полярная: theta или θ, например a*sin(b*theta)',
        usage_bipolar: 'Биполярная: v, например a*cos(b*v), u = f(v)',
        usage_params: 'Буквы как параметры (a, b, c), авто-создание ползунков',
        usage_edit: 'Клик для редактирования, диапазон [-значение, +значение]',
        usage_edit_html: '<strong>Клик для редактирования</strong>, диапазон авто',
        usage_play_html: '<strong>Кнопка ▶</strong> для анимации параметров',
        usage_multi_play_html: '<strong>Несколько параметров</strong> одновременно',
        usage_slider: 'Перетащите ползунок для настройки',
        usage_play: 'Кнопка ▶ для анимации',
        usage_multi_play: 'Поддержка одновременного воспроизведения',
        usage_play_all: '▶ Все - Старт/Пауза всех анимаций',
        usage_zoom: '🔍+ / 🔍- - Увеличить/Уменьшить (20% - 500%)',
        tip_title: '💡 Совет:',
        tip_content: 'Закрытие браузера не останавливает сервер.<br>Нажмите <strong>Ctrl+C</strong> в терминале.',
        examples_title: 'Быстрые Примеры (клик для загрузки):',
        example_quadratic: 'Квадратичная: a*x^2 + b*x + c',
        example_sine: 'Синус: a*sin(b*x) + c',
        example_gaussian: 'Гаусса: a*exp(-b*x^2)',
        example_logarithmic: 'Логарифмическая: a*log(b*x) + c',
        example_composite: 'Композиция: sin(a*x)*cos(b*x)',
        polar_examples: 'Полярные примеры (сначала переключить):',
        example_archimedes: 'Спираль Архимеда: a*theta',
        example_rose: 'Роза: a*sin(b*theta)',
        example_cardioid: 'Кардиоида: a*(1 + b*cos(theta))',
        example_log_spiral: 'Логарифмическая спираль: a*exp(b*theta)',
        bipolar: '🌐 Биполярная',
        bipolar_examples: 'Биполярные примеры (сначала переключить):',
        example_harmonic: 'Гармоническая: a*cos(b*v)',
        example_sine_mod: 'Синус модуляция: a*sin(b*v)',
        example_cosh: 'Гиперболический косинус: a*cosh(v)',
        example_linear: 'Линейный рост: a*v',
        save_load_title: '💾 Сохранить & Загрузить',
        save_to_file: '💾 Сохранить Файл',
        load_from_file: '📂 Загрузить Файл',
        drop_zone: '📥 Перетащите JSON сюда',
        show_axis_labels: 'Метки Осей:',
        decimal_precision: 'Точность:',
        speed_label: 'Скорость:',
        enter_expression: 'Введите математическое выражение'
    },
    // 日文 日本語
    ja: {
        title: '📊 軽量数学関数グラフ',
        settings_title: '⚙️ 設定',
        language: '言語:',
        font_size: 'フォントサイズ:',
        bg_color: '背景色:',
        curve_color: '曲線色:',
        button_color: 'ボタン色:',
        reset_settings: 'リセット',
        function_label: '数式を入力 (xを変数として使用):',
        coordinate_label: '座標系:',
        cartesian: '📊 直交座標',
        polar: '🌀 極座標',
        update_graph: '更新',
        reset_params: 'パラメータリセット',
        clear_canvas: 'キャンバス消去',
        play_all: '▶ 全て再生',
        pause_all: '⏸ 全て停止',
        zoom_label: 'ズーム:',
        reset_zoom: 'リセット',
        usage_title: '使用方法:',
        usage_basic: '基本演算: +, -, *, /, ^ (累乗)',
        usage_functions: '関数: sin, cos, tan, sqrt, log, exp, abs',
        usage_cartesian: '直交座標: xを使用、例 a*x^2 + b*x + c',
        usage_polar: '極座標: thetaまたはθ、例 a*sin(b*theta)',
        usage_bipolar: '双極座標: vを使用、例 a*cos(b*v)、u = f(v)',
        usage_params: '文字をパラメータとして使用 (a, b, c)、スライダー自動作成',
        usage_edit: 'クリックで編集、範囲は[-値, +値]に自動調整',
        usage_edit_html: '<strong>クリックで編集</strong>、範囲自動調整',
        usage_play_html: '<strong>▶ボタン</strong>でパラメータアニメーション',
        usage_multi_play_html: '<strong>複数パラメータ</strong>同時再生',
        usage_slider: 'スライダーをドラッグしてリアルタイム調整',
        usage_play: '▶ボタンでアニメーション',
        usage_multi_play: '同時再生対応',
        usage_play_all: '▶ 全て - 全アニメーション開始/停止',
        usage_zoom: '🔍+ / 🔍- - 拡大/縮小 (20% - 500%)',
        tip_title: '💡 ヒント:',
        tip_content: 'ブラウザを閉じてもサーバーは停止しません。<br>ターミナルで<strong>Ctrl+C</strong>を押してください。',
        examples_title: 'クイック例 (クリックで読み込み):',
        example_quadratic: '二次関数: a*x^2 + b*x + c',
        example_sine: '正弦関数: a*sin(b*x) + c',
        example_gaussian: 'ガウス関数: a*exp(-b*x^2)',
        example_logarithmic: '対数関数: a*log(b*x) + c',
        example_composite: '合成関数: sin(a*x)*cos(b*x)',
        polar_examples: '極座標例 (最初に極座標に切替):',
        example_archimedes: 'アルキメデス螺旋: a*theta',
        example_rose: 'バラ曲線: a*sin(b*theta)',
        example_cardioid: 'カージオイド: a*(1 + b*cos(theta))',
        example_log_spiral: '対数螺旋: a*exp(b*theta)',
        bipolar: '🌐 双極座標',
        bipolar_examples: '双極座標例 (最初に双極座標に切替):',
        example_harmonic: '調和曲線: a*cos(b*v)',
        example_sine_mod: '正弦変調: a*sin(b*v)',
        example_cosh: '双曲線余弦: a*cosh(v)',
        example_linear: '線形成長: a*v',
        save_load_title: '💾 保存と読込',
        save_to_file: '💾 ファイル保存',
        load_from_file: '📂 ファイル読込',
        drop_zone: '📥 JSONをここにドロップ',
        show_axis_labels: '軸ラベル表示:',
        decimal_precision: '小数精度:',
        speed_label: '速度:',
        enter_expression: '数式を入力してください'
    },
    // 韩文 한국어
    ko: {
        title: '📊 경량 수학 함수 그래프',
        settings_title: '⚙️ 설정',
        language: '언어:',
        font_size: '글꼴 크기:',
        bg_color: '배경색:',
        curve_color: '곡선 색:',
        button_color: '버튼 색:',
        reset_settings: '재설정',
        function_label: '수학 식 입력 (x를 변수로 사용):',
        coordinate_label: '좌표계:',
        cartesian: '📊 직교좌표',
        polar: '🌀 극좌표',
        update_graph: '업데이트',
        reset_params: '매개변수 재설정',
        clear_canvas: '캔버스 지우기',
        play_all: '▶ 모두 재생',
        pause_all: '⏸ 모두 일시정지',
        zoom_label: '줌:',
        reset_zoom: '재설정',
        usage_title: '사용 방법:',
        usage_basic: '기본 연산: +, -, *, /, ^ (거듭제곱)',
        usage_functions: '함수: sin, cos, tan, sqrt, log, exp, abs',
        usage_cartesian: '직교좌표: x 사용, 예: a*x^2 + b*x + c',
        usage_polar: '극좌표: theta 또는 θ, 예: a*sin(b*theta)',
        usage_bipolar: '쌍극좌표: v 사용, 예: a*cos(b*v), u = f(v)',
        usage_params: '문자를 매개변수로 사용 (a, b, c), 슬라이더 자동 생성',
        usage_edit: '클릭하여 편집, 범위는 [-값, +값]으로 자동 조정',
        usage_edit_html: '<strong>클릭하여 편집</strong>, 범위 자동 조정',
        usage_play_html: '<strong>▶ 버튼</strong>으로 매개변수 애니메이션',
        usage_multi_play_html: '<strong>여러 매개변수</strong> 동시 재생',
        usage_slider: '슬라이더를 드래그하여 실시간 조정',
        usage_play: '▶ 버튼으로 애니메이션',
        usage_multi_play: '동시 재생 지원',
        usage_play_all: '▶ 모두 - 모든 애니메이션 시작/일시정지',
        usage_zoom: '🔍+ / 🔍- - 확대/축소 (20% - 500%)',
        tip_title: '💡 팁:',
        tip_content: '브라우저를 닫아도 서버는 중지되지 않습니다.<br>터미널에서 <strong>Ctrl+C</strong>를 누르세요.',
        examples_title: '빠른 예제 (클릭하여 로드):',
        example_quadratic: '이차함수: a*x^2 + b*x + c',
        example_sine: '사인함수: a*sin(b*x) + c',
        example_gaussian: '가우스 함수: a*exp(-b*x^2)',
        example_logarithmic: '로그함수: a*log(b*x) + c',
        example_composite: '합성함수: sin(a*x)*cos(b*x)',
        polar_examples: '극좌표 예제 (먼저 극좌표로 전환):',
        example_archimedes: '아르키메데스 나선: a*theta',
        example_rose: '장미 곡선: a*sin(b*theta)',
        example_cardioid: '카디오이드: a*(1 + b*cos(theta))',
        example_log_spiral: '로그 나선: a*exp(b*theta)',
        bipolar: '🌐 쌍극좌표',
        bipolar_examples: '쌍극좌표 예제 (먼저 쌍극좌표로 전환):',
        example_harmonic: '조화 곡선: a*cos(b*v)',
        example_sine_mod: '사인 변조: a*sin(b*v)',
        example_cosh: '쌍곡 코사인: a*cosh(v)',
        example_linear: '선형 성장: a*v',
        save_load_title: '💾 저장 및 불러오기',
        save_to_file: '💾 파일 저장',
        load_from_file: '📂 파일 불러오기',
        drop_zone: '📥 JSON 파일을 여기에 드롭',
        show_axis_labels: '축 레이블 표시:',
        decimal_precision: '소수점 정밀도:',
        speed_label: '속도:',
        enter_expression: '수식을 입력하세요'
    },
    // 西班牙文 Español
    es: {
        title: '📊 Graficador Ligero de Funciones Matemáticas',
        settings_title: '⚙️ Configuración',
        language: 'Idioma:',
        font_size: 'Tamaño de Fuente:',
        bg_color: 'Color de Fondo:',
        curve_color: 'Color de Curva:',
        button_color: 'Color de Botón:',
        reset_settings: 'Restablecer',
        function_label: 'Ingrese expresión matemática (usar x como variable):',
        coordinate_label: 'Sistema de Coordenadas:',
        cartesian: '📊 Cartesianas',
        polar: '🌀 Polares',
        update_graph: 'Actualizar',
        reset_params: 'Restablecer Parámetros',
        clear_canvas: 'Borrar Lienzo',
        play_all: '▶ Reproducir Todo',
        pause_all: '⏸ Pausar Todo',
        zoom_label: 'Zoom:',
        reset_zoom: 'Restablecer',
        usage_title: 'Instrucciones:',
        usage_basic: 'Operaciones básicas: +, -, *, /, ^ (potencia)',
        usage_functions: 'Funciones: sin, cos, tan, sqrt, log, exp, abs',
        usage_cartesian: 'Cartesianas: Usar x, ej: a*x^2 + b*x + c',
        usage_polar: 'Polares: Usar theta o θ, ej: a*sin(b*theta)',
        usage_bipolar: 'Bipolar: Usar v, ej: a*cos(b*v), u = f(v)',
        usage_params: 'Letras como parámetros (a, b, c), creación automática de deslizadores',
        usage_edit: 'Clic para editar, rango se ajusta a [-valor, +valor]',
        usage_edit_html: '<strong>Clic para editar</strong>, rango auto-ajusta',
        usage_play_html: '<strong>Botón ▶</strong> para animar parámetros',
        usage_multi_play_html: '<strong>Múltiples parámetros</strong> en reproducción simultánea',
        usage_slider: 'Arrastrar deslizador para ajuste en tiempo real',
        usage_play: 'Botón ▶ para animar',
        usage_multi_play: 'Soporte de reproducción simultánea',
        usage_play_all: '▶ Todo - Iniciar/Pausar todas las animaciones',
        usage_zoom: '🔍+ / 🔍- - Acercar/Alejar (20% - 500%)',
        tip_title: '💡 Consejo:',
        tip_content: 'Cerrar el navegador no detiene el servidor.<br>Presione <strong>Ctrl+C</strong> en la terminal.',
        examples_title: 'Ejemplos Rápidos (clic para cargar):',
        example_quadratic: 'Cuadrática: a*x^2 + b*x + c',
        example_sine: 'Seno: a*sin(b*x) + c',
        example_gaussian: 'Gaussiana: a*exp(-b*x^2)',
        example_logarithmic: 'Logarítmica: a*log(b*x) + c',
        example_composite: 'Compuesta: sin(a*x)*cos(b*x)',
        polar_examples: 'Ejemplos Polares (cambiar a polar primero):',
        example_archimedes: 'Espiral de Arquímedes: a*theta',
        example_rose: 'Curva Rosa: a*sin(b*theta)',
        example_cardioid: 'Cardioide: a*(1 + b*cos(theta))',
        example_log_spiral: 'Espiral Logarítmica: a*exp(b*theta)',
        bipolar: '🌐 Bipolar',
        bipolar_examples: 'Ejemplos Bipolares (cambiar a bipolar primero):',
        example_harmonic: 'Curva Armónica: a*cos(b*v)',
        example_sine_mod: 'Modulación Seno: a*sin(b*v)',
        example_cosh: 'Coseno Hiperbólico: a*cosh(v)',
        example_linear: 'Crecimiento Lineal: a*v',
        save_load_title: '💾 Guardar y Cargar',
        save_to_file: '💾 Guardar Archivo',
        load_from_file: '📂 Cargar Archivo',
        drop_zone: '📥 Soltar JSON aquí',
        show_axis_labels: 'Mostrar Etiquetas de Ejes:',
        decimal_precision: 'Precisión Decimal:',
        speed_label: 'Velocidad:',
        enter_expression: 'Ingrese una expresión matemática'
    },
};

// 初始化
window.onload = function() {
    canvas = document.getElementById('graphCanvas');
    ctx = canvas.getContext('2d');
    
    // 设置canvas尺寸
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // 添加键盘事件监听
    document.addEventListener('keydown', handleKeyPress);
    
    // 初始化速度控制
    initSpeedControl();
    
    // 函数输入框实时更新（防抖）
    const functionInput = document.getElementById('functionInput');
    let inputDebounceTimer = null;
    if (functionInput) {
        functionInput.addEventListener('input', function() {
            clearTimeout(inputDebounceTimer);
            inputDebounceTimer = setTimeout(function() {
                updateGraph();
            }, 200);
        });
    }
    
    // 加载设置
    loadSettings();
    
    // 初始化拖拽功能
    initDropZone();
    
    // 初始化鼠标事件
    initMouseEvents();
    
    // 初始化坐标系下拉列表
    const coordinateSelect = document.getElementById('coordinateSelect');
    if (coordinateSelect) {
        coordinateSelect.value = coordinateSystem;
    }
    
    // 初始绘制
    updateGraph();
};

// 调整canvas尺寸
function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    if (currentFunction) {
        drawGraph();
    }
}

// 更新图像
function updateGraph() {
    const functionInput = document.getElementById('functionInput').value.trim();
    const errorMessage = document.getElementById('errorMessage');
    
    if (!functionInput) {
        errorMessage.textContent = i18n[currentLanguage].enter_expression;
        errorMessage.style.display = 'block';
        return;
    }
    
    try {
        // 提取参数
        extractParameters(functionInput);
        
        // 创建参数控制
        createParameterControls();
        
        currentFunction = functionInput;
        errorMessage.style.display = 'none';
        
        // 绘制图像
        drawGraph();
    } catch (error) {
        errorMessage.textContent = '错误: ' + error.message;
        errorMessage.style.display = 'block';
    }
}

// 预处理表达式：添加隐式乘法
function preprocessExpression(expr) {
    // 规则1: 数字后跟字母 → 加*（如 2x → 2*x, 3a → 3*a）
    expr = expr.replace(/(\d)([a-zA-Z])/g, '$1*$2');
    // 规则2: 数字后跟左括号 → 加*（如 2(x+1) → 2*(x+1)）
    expr = expr.replace(/(\d)\(/g, '$1*(');
    // 规则3: 右括号后跟左括号 → 加*（如 (a+1)(b-1) → (a+1)*(b-1)）
    expr = expr.replace(/\)\(/g, ')*(');
    // 规则4: 右括号后跟字母 → 加*（如 (x+1)a → (x+1)*a）
    expr = expr.replace(/\)([a-zA-Z])/g, ')*$1');
    // 规则5: 右括号后跟数字 → 加*（如 (x+1)2 → (x+1)*2）
    expr = expr.replace(/\)(\d)/g, ')*$1');
    return expr;
}

// 提取参数
function extractParameters(expression) {
    // 预处理：先补全隐式乘法
    let cleaned = preprocessExpression(expression);
    // 移除已知数学函数和常量，避免它们被识别为参数
    cleaned = cleaned.replace(/\b(asinh|acosh|atanh|sinh|cosh|tanh|asin|acos|atan|sin|cos|tan|sqrt|log|ln|exp|abs|cot|sec|csc|floor|ceil|round|sign|min|max|pi|e)\b/g, '');
    
    // 匹配所有字母（参数）
    const paramMatches = cleaned.match(/[a-zA-Z]+/g);
    
    parameters = {};
    if (paramMatches) {
        // 根据坐标系排除对应的变量
        const excludedVars = ['x'];
        if (coordinateSystem === 'polar') {
            excludedVars.push('theta', 'θ');
        } else if (coordinateSystem === 'bipolar') {
            excludedVars.push('v', 'u', 'τ');
        }
        paramMatches.forEach(param => {
            if (!excludedVars.includes(param) && param.toLowerCase() !== 'theta' && param.toLowerCase() !== 'τ') { // 排除变量
                if (!parameters[param]) {
                    parameters[param] = {
                        min: -10,
                        max: 10,
                        value: 1,
                        step: 0.1
                    };
                    // 如果已有值，保留
                    if (parameterValues[param] !== undefined) {
                        parameters[param].value = parameterValues[param];
                    }
                }
            }
        });
    }
}

// 创建参数控制
function createParameterControls() {
    const container = document.getElementById('parameters');
    container.innerHTML = '';
    
    Object.keys(parameters).forEach(param => {
        const control = document.createElement('div');
        control.className = 'parameter-control';
        
        const label = document.createElement('label');
        label.innerHTML = `
            <span class="param-name">${param}</span>
            <span class="param-value param-value-editable" id="value-${param}" onclick="editParameterValue('${param}')">${parameters[param].value.toFixed(2)}</span>
        `;
        
        const sliderContainer = document.createElement('div');
        sliderContainer.className = 'slider-container';
        
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = parameters[param].min;
        slider.max = parameters[param].max;
        slider.step = parameters[param].step;
        slider.value = parameters[param].value;
        slider.id = `slider-${param}`;
        
        slider.addEventListener('input', function() {
            parameters[param].value = parseFloat(this.value);
            parameterValues[param] = parameters[param].value;
            document.getElementById(`value-${param}`).textContent = parameters[param].value.toFixed(2);
            drawGraph();
        });
        
        // 创建播放按钮
        const playButton = document.createElement('button');
        playButton.className = 'play-button';
        playButton.id = `play-${param}`;
        playButton.innerHTML = '▶';
        playButton.title = '播放参数动画';
        playButton.onclick = function() {
            toggleParameterAnimation(param);
        };
        
        sliderContainer.appendChild(slider);
        sliderContainer.appendChild(playButton);
        
        control.appendChild(label);
        control.appendChild(sliderContainer);
        container.appendChild(control);
    });
}

// 绘制图像
function drawGraph() {
    if (!currentFunction) return;
    
    const width = canvas.width;
    const height = canvas.height;
    
    // 清空画布
    ctx.clearRect(0, 0, width, height);
    
    // 根据坐标系类型绘制
    if (coordinateSystem === 'cartesian') {
        // 直角坐标系
        drawGrid(width, height);
        drawAxes(width, height);
        drawFunction(width, height);
    } else if (coordinateSystem === 'polar') {
        // 极坐标系
        drawPolarGrid(width, height);
        drawPolarAxes(width, height);
        drawPolarFunction(width, height);
    } else if (coordinateSystem === 'bipolar') {
        // 双极坐标系
        drawBipolarGrid(width, height);
        drawBipolarAxes(width, height);
        drawBipolarFunction(width, height);
    }
}

// 绘制网格
function drawGrid(width, height) {
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    
    const baseScale = Math.min(width, height) / 20;
    const scale = baseScale * zoomLevel;
    const centerX = width / 2;
    const centerY = height / 2;
    
    // 垂直线
    for (let x = centerX % scale; x < width; x += scale) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }
    
    // 水平线
    for (let y = centerY % scale; y < height; y += scale) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }
}

// 绘制坐标轴
function drawAxes(width, height) {
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    
    const centerX = width / 2;
    const centerY = height / 2;
    const baseScale = Math.min(width, height) / 20;
    const scale = baseScale * zoomLevel;
    
    // X轴
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
    
    // Y轴
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();
    
    // 箭头
    drawArrow(width - 10, centerY, 0);
    drawArrow(centerX, 10, -Math.PI / 2);
    
    // 标签（仅当设置开启时显示）
    if (settings.showAxisLabels) {
        ctx.fillStyle = '#333';
        ctx.font = '14px Arial';
        ctx.fillText('x', width - 20, centerY - 10);
        ctx.fillText('y', centerX + 10, 20);
        
        // 计算刻度间隔
        const stepX = Math.pow(10, Math.floor(Math.log10(10 / zoomLevel)));
        const startK = Math.ceil((-centerX / scale) / stepX);
        const endK = Math.floor(((width - centerX) / scale) / stepX);
        
        // 判断是否应该显示数字（放大程度过高时不显示）
        const shouldShowNumbers = zoomLevel <= 5.0; // 放大超过5倍时不显示数字
        
        // 绘制X轴刻度和数字
        for (let k = startK; k <= endK; k++) {
            if (k === 0) continue; // 跳过原点
            const x = centerX + k * stepX * scale;
            
            // 刻度线
            ctx.beginPath();
            ctx.moveTo(x, centerY - 5);
            ctx.lineTo(x, centerY + 5);
            ctx.stroke();
            
            // 数字（根据缩放级别决定是否显示）
            if (shouldShowNumbers) {
                const value = k * stepX;
                let label;
                if (Number.isInteger(value)) {
                    label = value.toString();
                } else {
                    // 最多显示1位小数
                    label = value.toFixed(1);
                    // 如果小数部分为0，显示为整数
                    if (label.endsWith('.0')) {
                        label = label.slice(0, -2);
                    }
                }
                ctx.fillText(label, x - 10, centerY + 20);
            }
        }
        
        // 绘制Y轴刻度和数字
        const stepY = stepX;
        const startY = Math.ceil((-centerY / scale) / stepY);
        const endY = Math.floor(((height - centerY) / scale) / stepY);
        
        for (let k = startY; k <= endY; k++) {
            if (k === 0) continue; // 跳过原点
            const y = centerY - k * stepY * scale;
            
            // 刻度线
            ctx.beginPath();
            ctx.moveTo(centerX - 5, y);
            ctx.lineTo(centerX + 5, y);
            ctx.stroke();
            
            // 数字（根据缩放级别决定是否显示）
            if (shouldShowNumbers) {
                const value = k * stepY;
                let label;
                if (Number.isInteger(value)) {
                    label = value.toString();
                } else {
                    // 最多显示1位小数
                    label = value.toFixed(1);
                    // 如果小数部分为0，显示为整数
                    if (label.endsWith('.0')) {
                        label = label.slice(0, -2);
                    }
                }
                ctx.fillText(label, centerX + 10, y + 5);
            }
        }
        
        // 原点标记
        ctx.fillText('0', centerX + 5, centerY + 20);
    }
}

// 绘制箭头
function drawArrow(x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, -5);
    ctx.lineTo(-10, 5);
    ctx.closePath();
    ctx.fillStyle = '#333';
    ctx.fill();
    ctx.restore();
}

// 绘制函数
function drawFunction(width, height) {
    ctx.strokeStyle = settings.curveColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    const baseScale = Math.min(width, height) / 20;
    const scale = baseScale * zoomLevel;
    const centerX = width / 2;
    const centerY = height / 2;
    
    let firstPoint = true;
    
    for (let px = 0; px < width; px++) {
        // 将像素坐标转换为数学坐标
        const x = (px - centerX) / scale;
        
        try {
            // 计算y值
            const y = evaluateFunction(x);
            
            // 将数学坐标转换为像素坐标
            const py = centerY - y * scale;
            
            // 检查是否在合理范围内
            if (isFinite(y) && py >= -1000 && py <= height + 1000) {
                if (firstPoint) {
                    ctx.moveTo(px, py);
                    firstPoint = false;
                } else {
                    ctx.lineTo(px, py);
                }
            } else {
                firstPoint = true;
            }
        } catch (error) {
            firstPoint = true;
        }
    }
    
    ctx.stroke();
}

// 评估函数
function evaluateFunction(x) {
    // 预处理：补全隐式乘法
    let expr = preprocessExpression(currentFunction);
    
    // 替换参数
    Object.keys(parameters).forEach(param => {
        const regex = new RegExp(`\\b${param}\\b`, 'g');
        expr = expr.replace(regex, parameters[param].value);
    });
    
    // 替换数学函数（注意：长名函数必须在短名函数之前替换，如 asinh 在 sin 之前）
    expr = expr.replace(/\basinh\b/g, 'Math.asinh');
    expr = expr.replace(/\bacosh\b/g, 'Math.acosh');
    expr = expr.replace(/\batanh\b/g, 'Math.atanh');
    expr = expr.replace(/\basin\b/g, 'Math.asin');
    expr = expr.replace(/\bacos\b/g, 'Math.acos');
    expr = expr.replace(/\batan\b/g, 'Math.atan');
    expr = expr.replace(/\bsinh\b/g, 'Math.sinh');
    expr = expr.replace(/\bcosh\b/g, 'Math.cosh');
    expr = expr.replace(/\btanh\b/g, 'Math.tanh');
    expr = expr.replace(/\bsin\b/g, 'Math.sin');
    expr = expr.replace(/\bcos\b/g, 'Math.cos');
    expr = expr.replace(/\btan\b/g, 'Math.tan');
    expr = expr.replace(/\bsqrt\b/g, 'Math.sqrt');
    expr = expr.replace(/\blog\b/g, 'Math.log');
    expr = expr.replace(/\bln\b/g, 'Math.log');
    expr = expr.replace(/\bexp\b/g, 'Math.exp');
    expr = expr.replace(/\babs\b/g, 'Math.abs');
    expr = expr.replace(/\bfloor\b/g, 'Math.floor');
    expr = expr.replace(/\bceil\b/g, 'Math.ceil');
    expr = expr.replace(/\bround\b/g, 'Math.round');
    expr = expr.replace(/\bsign\b/g, 'Math.sign');
    expr = expr.replace(/\bpi\b/g, 'Math.PI');
    expr = expr.replace(/\be\b/g, 'Math.E');
    
    // 替换幂运算
    expr = expr.replace(/\^/g, '**');
    
    // 替换x（在直角坐标系中）或theta（在极坐标系中）
    if (coordinateSystem === 'cartesian') {
        expr = expr.replace(/\bx\b/g, x);
    } else if (coordinateSystem === 'bipolar') {
        expr = expr.replace(/\bv\b/g, x);
        expr = expr.replace(/\bτ\b/g, x);
    } else {
        expr = expr.replace(/\btheta\b/g, x);
        expr = expr.replace(/\bθ\b/g, x);
    }
    
    // 定义辅助函数（用于 cot、sec、csc 等 JS 原生不支持的函数）
    var cot = function(v) { return 1 / Math.tan(v); };
    var sec = function(v) { return 1 / Math.cos(v); };
    var csc = function(v) { return 1 / Math.sin(v); };
    
    // 计算结果
    try {
        return eval(expr);
    } catch (error) {
        throw new Error('无法计算表达式');
    }
}

// 绘制极坐标网格
function drawPolarGrid(width, height) {
    const centerX = width / 2;
    const centerY = height / 2;
    const baseRadius = Math.min(width, height) / 2 - 20;
    const maxRadius = baseRadius * zoomLevel;
    
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    
    // 绘制同心圆
    const circles = 5;
    for (let i = 1; i <= circles; i++) {
        const radius = (maxRadius / circles) * i;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.stroke();
    }
    
    // 绘制径向线
    const lines = 12;
    for (let i = 0; i < lines; i++) {
        const angle = (i / lines) * 2 * Math.PI;
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(
            centerX + maxRadius * Math.cos(angle),
            centerY + maxRadius * Math.sin(angle)
        );
        ctx.stroke();
    }
}

// 绘制极坐标轴
function drawPolarAxes(width, height) {
    const centerX = width / 2;
    const centerY = height / 2;
    const baseRadius = Math.min(width, height) / 2 - 20;
    const maxRadius = baseRadius * zoomLevel;
    
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    
    // 绘制主轴线
    ctx.beginPath();
    ctx.moveTo(centerX - maxRadius, centerY);
    ctx.lineTo(centerX + maxRadius, centerY);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - maxRadius);
    ctx.lineTo(centerX, centerY + maxRadius);
    ctx.stroke();
    
    // 标签（仅当设置开启时显示）
    if (settings.showAxisLabels) {
        ctx.fillStyle = '#333';
        ctx.font = '14px Arial';
        ctx.fillText('0°', centerX + maxRadius - 20, centerY - 10);
        ctx.fillText('90°', centerX + 10, centerY - maxRadius + 20);
        ctx.fillText('180°', centerX - maxRadius + 10, centerY - 10);
        ctx.fillText('270°', centerX + 10, centerY + maxRadius - 10);
        
        // 绘制径向刻度
        const circles = 5;
        for (let i = 1; i <= circles; i++) {
            const radius = (maxRadius / circles) * i;
            const value = (i * 10 / circles / zoomLevel).toFixed(1);
            ctx.fillText(value, centerX + 5, centerY - radius + 5);
        }
    }
}

// 绘制极坐标函数
function drawPolarFunction(width, height) {
    ctx.strokeStyle = settings.curveColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    const centerX = width / 2;
    const centerY = height / 2;
    const baseRadius = Math.min(width, height) / 2 - 20;
    const maxRadius = baseRadius * zoomLevel;
    const scale = maxRadius / 10; // 缩放比例
    
    let firstPoint = true;
    
    // 从 0 到 4π，绘制完整的极坐标曲线
    const steps = 1000;
    const maxAngle = 4 * Math.PI;
    
    for (let i = 0; i <= steps; i++) {
        const theta = (i / steps) * maxAngle;
        
        try {
            // 计算r值
            const r = evaluateFunction(theta);
            
            // 转换为直角坐标
            const x = centerX + r * scale * Math.cos(theta);
            const y = centerY + r * scale * Math.sin(theta);
            
            // 检查是否在合理范围内
            if (isFinite(r) && isFinite(x) && isFinite(y)) {
                if (firstPoint) {
                    ctx.moveTo(x, y);
                    firstPoint = false;
                } else {
                    ctx.lineTo(x, y);
                }
            } else {
                firstPoint = true;
            }
        } catch (error) {
            firstPoint = true;
        }
    }
    
    ctx.stroke();
}

// 绘制双极坐标网格
function drawBipolarGrid(width, height) {
    const centerX = width / 2;
    const centerY = height / 2;
    const focalDist = Math.min(width, height) / 6 * zoomLevel;
    
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 1;
    
    // 绘制常数u的圆（阿波罗尼奥斯圆），中心在x轴上
    const uValues = [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2];
    for (const u of uValues) {
        const tanhU = Math.tanh(u);
        const sinhU = Math.sinh(u);
        if (Math.abs(tanhU) < 0.001) continue; // 跳过u=0（y轴）
        
        const circleCx = centerX + focalDist / tanhU;
        const circleR = focalDist / Math.abs(sinhU);
        
        // 裁剪到画布可见范围
        if (circleR > 0 && circleR < width * 5) {
            ctx.beginPath();
            ctx.arc(circleCx, centerY, circleR, 0, 2 * Math.PI);
            ctx.stroke();
        }
    }
    
    // 绘制常数v的弧（穿过两个焦点的圆）
    const vValues = [0, Math.PI / 6, Math.PI / 3, Math.PI / 2, 2 * Math.PI / 3, 5 * Math.PI / 6, Math.PI, 7 * Math.PI / 6, 4 * Math.PI / 3, 3 * Math.PI / 2, 5 * Math.PI / 3, 11 * Math.PI / 6];
    for (const v of vValues) {
        const sinV = Math.sin(v);
        const tanV = Math.tan(v);
        
        if (Math.abs(sinV) < 0.001) continue; // v接近0或π，曲线退化为直线
        
        const circleCy = centerY - focalDist / tanV;
        const circleR = focalDist / Math.abs(sinV);
        
        if (circleR > 0 && circleR < width * 5) {
            ctx.beginPath();
            ctx.arc(centerX, circleCy, circleR, 0, 2 * Math.PI);
            ctx.stroke();
        }
    }
}

// 绘制双极坐标轴
function drawBipolarAxes(width, height) {
    const centerX = width / 2;
    const centerY = height / 2;
    const focalDist = Math.min(width, height) / 6 * zoomLevel;
    
    // 绘制笛卡尔参考轴
    ctx.strokeStyle = '#999';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();
    
    ctx.setLineDash([]);
    
    // 绘制两个焦点
    const focusSize = 6;
    ctx.fillStyle = '#ff4444';
    
    // 焦点1: (-a, 0)
    ctx.beginPath();
    ctx.arc(centerX - focalDist, centerY, focusSize, 0, 2 * Math.PI);
    ctx.fill();
    
    // 焦点2: (+a, 0)
    ctx.beginPath();
    ctx.arc(centerX + focalDist, centerY, focusSize, 0, 2 * Math.PI);
    ctx.fill();
    
    // 标签
    if (settings.showAxisLabels) {
        ctx.fillStyle = '#333';
        ctx.font = '14px Arial';
        ctx.fillText('F₁', centerX - focalDist - 15, centerY - 12);
        ctx.fillText('F₂', centerX + focalDist + 5, centerY - 12);
        ctx.fillText('x', width - 20, centerY - 10);
        ctx.fillText('y', centerX + 10, 20);
        
        // 标注u值的标签
        ctx.fillStyle = '#888';
        ctx.font = '11px Arial';
        const uLabels = [
            { u: -2, label: 'u=-2' },
            { u: -1, label: 'u=-1' },
            { u: 1, label: 'u=1' },
            { u: 2, label: 'u=2' }
        ];
        for (const item of uLabels) {
            const tanhU = Math.tanh(item.u);
            if (Math.abs(tanhU) > 0.01) {
                const cx = centerX + focalDist / tanhU;
                const labelX = Math.max(10, Math.min(width - 40, cx + 5));
                ctx.fillText(item.label, labelX, centerY - 5);
            }
        }
        
        // v=0和v=π标签
        ctx.fillText('v=0', centerX + focalDist + 5, centerY + 15);
        ctx.fillText('v=π', centerX - focalDist - 20, centerY + 15);
    }
}

// 绘制双极坐标函数
function drawBipolarFunction(width, height) {
    ctx.strokeStyle = settings.curveColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    const centerX = width / 2;
    const centerY = height / 2;
    const focalDist = Math.min(width, height) / 6 * zoomLevel;
    
    let firstPoint = true;
    
    // v从0到2π遍历
    const steps = 2000;
    const maxV = 2 * Math.PI;
    
    for (let i = 0; i <= steps; i++) {
        const v = (i / steps) * maxV;
        
        try {
            // 计算u值: u = f(v)
            const u = evaluateFunction(v);
            
            if (!isFinite(u)) {
                firstPoint = true;
                continue;
            }
            
            // 双极坐标到笛卡尔坐标的转换
            // x = a * sinh(u) / (cosh(u) - cos(v))
            // y = a * sin(v) / (cosh(u) - cos(v))
            const sinhU = Math.sinh(u);
            const coshU = Math.cosh(u);
            const cosV = Math.cos(v);
            const sinV = Math.sin(v);
            const denom = coshU - cosV;
            
            if (Math.abs(denom) < 0.0001) {
                firstPoint = true;
                continue;
            }
            
            const bx = focalDist * sinhU / denom;
            const by = focalDist * sinV / denom;
            
            const px = centerX + bx;
            const py = centerY - by;
            
            if (isFinite(px) && isFinite(py) && px > -width && px < width * 2 && py > -height && py < height * 2) {
                if (firstPoint) {
                    ctx.moveTo(px, py);
                    firstPoint = false;
                } else {
                    ctx.lineTo(px, py);
                }
            } else {
                firstPoint = true;
            }
        } catch (error) {
            firstPoint = true;
        }
    }
    
    ctx.stroke();
}

// 加载示例
function loadExample(expression) {
    document.getElementById('functionInput').value = expression;
    updateGraph();
}

// 重置参数
function resetParameters() {
    // 停止所有动画
    Object.keys(animationStates).forEach(param => {
        stopParameterAnimation(param);
    });
    animationStates = {};
    
    // 更新全局播放按钮
    const playAllBtn = document.getElementById('playAllBtn');
    if (playAllBtn) {
        playAllBtn.innerHTML = '▶ 播放全部';
        playAllBtn.classList.remove('playing');
    }
    
    Object.keys(parameters).forEach(param => {
        parameters[param].value = 1;
        parameterValues[param] = 1;
        const slider = document.getElementById(`slider-${param}`);
        const valueDisplay = document.getElementById(`value-${param}`);
        if (slider) slider.value = 1;
        if (valueDisplay) valueDisplay.textContent = '1.00';
    });
    drawGraph();
}

// 清空画布
function clearCanvas() {
    // 停止所有动画
    Object.keys(animationStates).forEach(param => {
        stopParameterAnimation(param);
    });
    animationStates = {};
    if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
    
    // 更新全局播放按钮
    const playAllBtn = document.getElementById('playAllBtn');
    if (playAllBtn) {
        playAllBtn.innerHTML = '▶ 播放全部';
        playAllBtn.classList.remove('playing');
    }
    
    // 重置缩放
    zoomLevel = 1.0;
    updateZoomDisplay();
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    currentFunction = '';
    document.getElementById('functionInput').value = '';
    document.getElementById('parameters').innerHTML = '';
    parameters = {};
    parameterValues = {};
}

// 处理键盘按键
function handleKeyPress(event) {
    // Ctrl/Cmd + Enter 更新图像
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        updateGraph();
    }
    
    // Escape 清空画布
    if (event.key === 'Escape') {
        clearCanvas();
    }
}

// 编辑参数值
function editParameterValue(param) {
    const valueElement = document.getElementById(`value-${param}`);
    const currentValue = parameters[param].value;
    
    // 创建输入框
    const input = document.createElement('input');
    input.type = 'number';
    input.step = '0.1';
    input.value = currentValue;
    input.className = 'param-value-input';
    input.id = `input-${param}`;
    
    // 替换显示元素
    valueElement.parentNode.replaceChild(input, valueElement);
    
    // 聚焦并选中文本
    input.focus();
    input.select();
    
    // 处理回车键
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            confirmParameterValue(param);
        } else if (e.key === 'Escape') {
            cancelParameterValueEdit(param);
        }
    });
    
    // 处理失去焦点
    input.addEventListener('blur', function() {
        confirmParameterValue(param);
    });
}

// 确认参数值修改
function confirmParameterValue(param) {
    const input = document.getElementById(`input-${param}`);
    if (!input) return;
    
    const newValue = parseFloat(input.value);
    
    if (isNaN(newValue)) {
        cancelParameterValueEdit(param);
        return;
    }
    
    // 更新参数值
    parameters[param].value = newValue;
    parameterValues[param] = newValue;
    
    // 调整滑块范围: [-abs(newValue), +abs(newValue)]
    const newRange = Math.abs(newValue);
    if (newRange > 0) {
        parameters[param].min = -newRange;
        parameters[param].max = newRange;
    }
    
    // 重新创建控件以应用新范围
    createParameterControls();
    
    // 重新绘制图像
    drawGraph();
}

// 取消参数值编辑
function cancelParameterValueEdit(param) {
    const input = document.getElementById(`input-${param}`);
    if (!input) return;
    
    // 恢复原来的显示
    const label = input.parentNode;
    const span = document.createElement('span');
    span.className = 'param-value param-value-editable';
    span.id = `value-${param}`;
    span.textContent = parameters[param].value.toFixed(2);
    span.onclick = function() { editParameterValue(param); };
    
    label.replaceChild(span, input);
}

// 切换参数动画
function toggleParameterAnimation(param) {
    const button = document.getElementById(`play-${param}`);
    
    if (animationStates[param] && animationStates[param].playing) {
        // 停止动画
        stopParameterAnimation(param);
    } else {
        // 开始动画
        startParameterAnimation(param);
    }
}

// 开始参数动画
function startParameterAnimation(param) {
    // 初始化动画状态
    animationStates[param] = {
        playing: true,
        direction: 1, // 1 为正向，-1 为反向
        speed: animationSpeed
    };
    
    // 更新按钮样式
    const button = document.getElementById(`play-${param}`);
    button.innerHTML = '⏸';
    button.classList.add('playing');
    button.title = '暂停参数动画';
    
    // 如果没有动画在运行，启动动画循环
    if (!animationFrameId) {
        animationLoop();
    }
}

// 停止参数动画
function stopParameterAnimation(param) {
    if (animationStates[param]) {
        animationStates[param].playing = false;
    }
    
    // 更新按钮样式
    const button = document.getElementById(`play-${param}`);
    button.innerHTML = '▶';
    button.classList.remove('playing');
    button.title = '播放参数动画';
    
    // 检查是否所有动画都停止了
    checkAllAnimationsStopped();
}

// 检查是否所有动画都停止了
function checkAllAnimationsStopped() {
    const hasPlaying = Object.values(animationStates).some(state => state.playing);
    if (!hasPlaying && animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
    }
}

// 动画循环
function animationLoop() {
    let hasActiveAnimation = false;
    
    // 更新所有正在播放的参数
    Object.keys(animationStates).forEach(param => {
        if (animationStates[param].playing) {
            hasActiveAnimation = true;
            updateParameterAnimation(param);
        }
    });
    
    // 如果还有动画在运行，继续下一帧
    if (hasActiveAnimation) {
        animationFrameId = requestAnimationFrame(animationLoop);
    } else {
        animationFrameId = null;
    }
}

// 更新单个参数的动画
function updateParameterAnimation(param) {
    const state = animationStates[param];
    const paramData = parameters[param];
    
    // 计算新值
    let newValue = paramData.value + state.direction * state.speed;
    
    // 检查是否超出范围
    if (newValue >= paramData.max) {
        newValue = paramData.max;
        state.direction = -1; // 反向
    } else if (newValue <= paramData.min) {
        newValue = paramData.min;
        state.direction = 1; // 正向
    }
    
    // 更新参数值
    paramData.value = newValue;
    parameterValues[param] = newValue;
    
    // 更新UI
    const slider = document.getElementById(`slider-${param}`);
    const valueDisplay = document.getElementById(`value-${param}`);
    if (slider) slider.value = newValue;
    if (valueDisplay) valueDisplay.textContent = newValue.toFixed(2);
    
    // 重新绘制图像
    drawGraph();
}

// 初始化速度控制
function initSpeedControl() {
    const speedSlider = document.getElementById('speedSlider');
    
    speedSlider.addEventListener('input', function() {
        const newSpeed = parseFloat(this.value);
        animationSpeed = newSpeed;
        const speedValueEl = document.getElementById('speedValue');
        if (speedValueEl) speedValueEl.textContent = newSpeed.toFixed(2);
        
        // 更新所有正在播放的参数的速度
        Object.keys(animationStates).forEach(param => {
            if (animationStates[param].playing) {
                animationStates[param].speed = newSpeed;
            }
        });
    });
}

// 编辑速度值
function editSpeedValue() {
    const speedValue = document.getElementById('speedValue');
    if (!speedValue) return;
    
    const currentValue = animationSpeed;
    
    // 创建输入框
    const input = document.createElement('input');
    input.type = 'number';
    input.step = '0.01';
    input.min = '0.01';
    input.value = currentValue;
    input.className = 'speed-value-input';
    input.id = 'speedValueInput';
    
    // 替换显示元素
    speedValue.parentNode.replaceChild(input, speedValue);
    
    // 聚焦并选中文本
    input.focus();
    input.select();
    
    // 处理回车键和逃逸键
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            confirmSpeedEdit();
        } else if (e.key === 'Escape') {
            cancelSpeedEdit();
        }
    });
    
    // 处理失去焦点
    input.addEventListener('blur', function() {
        confirmSpeedEdit();
    });
}

// 确认速度修改
function confirmSpeedEdit() {
    const input = document.getElementById('speedValueInput');
    if (!input) return;
    
    const newSpeed = parseFloat(input.value);
    
    if (isNaN(newSpeed) || newSpeed <= 0) {
        cancelSpeedEdit();
        return;
    }
    
    // 更新动画速度
    animationSpeed = newSpeed;
    
    // 动态调整滑动条上限：若输入值超过当前max，则将max设为输入值的2倍
    const speedSlider = document.getElementById('speedSlider');
    const currentMax = parseFloat(speedSlider.max);
    if (newSpeed > currentMax) {
        speedSlider.max = (newSpeed * 2).toFixed(2);
    }
    // 若输入值小于当前min，将min设为输入值的一半
    const currentMin = parseFloat(speedSlider.min);
    if (newSpeed < currentMin) {
        speedSlider.min = Math.max(0.001, newSpeed / 2).toFixed(3);
    }
    speedSlider.value = newSpeed;
    
    // 更新所有正在播放的参数的速度
    Object.keys(animationStates).forEach(param => {
        if (animationStates[param].playing) {
            animationStates[param].speed = newSpeed;
        }
    });
    
    // 恢复显示元素
    restoreSpeedDisplay(newSpeed);
}

// 取消速度编辑
function cancelSpeedEdit() {
    const input = document.getElementById('speedValueInput');
    if (!input) return;
    restoreSpeedDisplay(animationSpeed);
}

// 恢复速度显示
function restoreSpeedDisplay(speed) {
    const input = document.getElementById('speedValueInput');
    if (!input) return;
    
    const span = document.createElement('span');
    span.id = 'speedValue';
    span.className = 'speed-value-editable';
    span.textContent = speed.toFixed(2);
    span.onclick = function() { editSpeedValue(); };
    
    input.parentNode.replaceChild(span, input);
}

// 设置坐标系
function setCoordinateSystem(system) {
    coordinateSystem = system;
    
    // 更新下拉列表状态
    const coordinateSelect = document.getElementById('coordinateSelect');
    if (coordinateSelect) {
        coordinateSelect.value = system;
    }
    
    // 立即重新处理表达式、重建参数控件并绘制图像
    updateGraph();
}

// 切换全部参数播放
function togglePlayAll() {
    const button = document.getElementById('playAllBtn');
    
    // 检查是否有任何参数在播放
    const hasPlaying = Object.values(animationStates).some(state => state.playing);
    
    if (hasPlaying) {
        // 停止所有动画
        stopAllAnimations();
        button.innerHTML = '▶ 播放全部';
        button.classList.remove('playing');
    } else {
        // 开始所有参数动画
        playAllAnimations();
        button.innerHTML = '⏸ 暂停全部';
        button.classList.add('playing');
    }
}

// 播放所有参数
function playAllAnimations() {
    Object.keys(parameters).forEach(param => {
        if (!animationStates[param] || !animationStates[param].playing) {
            startParameterAnimation(param);
        }
    });
}

// 停止所有参数
function stopAllAnimations() {
    Object.keys(animationStates).forEach(param => {
        stopParameterAnimation(param);
    });
}

// 放大
function zoomIn() {
    zoomLevel = zoomLevel * 1.2; // 无限制放大
    updateZoomDisplay();
    drawGraph();
}

// 缩小
function zoomOut() {
    zoomLevel = zoomLevel / 1.2; // 无限制缩小
    updateZoomDisplay();
    drawGraph();
}

// 重置缩放
function resetZoom() {
    zoomLevel = 1.0;
    updateZoomDisplay();
    drawGraph();
}

// 开始持续放大
function startZoomIn() {
    // 立即执行一次
    zoomIn();
    
    // 设置定时器，每100ms执行一次
    zoomIntervalId = setInterval(() => {
        zoomIn();
    }, 100);
}

// 开始持续缩小
function startZoomOut() {
    // 立即执行一次
    zoomOut();
    
    // 设置定时器，每100ms执行一次
    zoomIntervalId = setInterval(() => {
        zoomOut();
    }, 100);
}

// 停止缩放
function stopZoom() {
    if (zoomIntervalId) {
        clearInterval(zoomIntervalId);
        zoomIntervalId = null;
    }
}

// 更新缩放显示
function updateZoomDisplay() {
    const zoomValue = document.getElementById('zoomValue');
    if (zoomValue) {
        zoomValue.textContent = Math.round(zoomLevel * 100) + '%';
    }
}

// 切换设置面板
function toggleSettings() {
    const panel = document.getElementById('settingsPanel');
    panel.classList.toggle('show');
}

// 改变语言
function changeLanguage(lang) {
    currentLanguage = lang;
    settings.language = lang;
    applyLanguage();
    saveSettings();
}

// 应用语言
function applyLanguage() {
    const texts = i18n[currentLanguage];
    
    // 更新所有带有 data-i18n 属性的元素
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (texts[key]) {
            // 检查是否需要使用 innerHTML（包含HTML标签的内容）
            if (key === 'tip_content' || element.hasAttribute('data-i18n-html')) {
                element.innerHTML = texts[key];
            } else {
                element.textContent = texts[key];
            }
        }
    });
    
    // 更新动态生成的文本
    const playAllBtn = document.getElementById('playAllBtn');
    if (playAllBtn) {
        const isPlaying = playAllBtn.classList.contains('playing');
        playAllBtn.textContent = isPlaying ? texts.pause_all : texts.play_all;
    }
}

// 改变字体大小
function changeFontSize(size) {
    const fontSize = parseInt(size);
    settings.fontSize = fontSize;
    document.body.style.fontSize = fontSize + 'px';
    
    const fontSizeValue = document.getElementById('fontSizeValue');
    if (fontSizeValue) {
        fontSizeValue.textContent = fontSize + 'px';
    }
    
    saveSettings();
}

// 改变背景颜色
function changeBgColor(color) {
    settings.bgColor = color;
    
    // 生成渐变色：从选定颜色到稍微深一点的颜色
    const darkerColor = adjustColor(color, -30);
    const gradient = `linear-gradient(135deg, ${color} 0%, ${darkerColor} 100%)`;
    
    document.body.style.background = gradient;
    saveSettings();
}

// 改变曲线颜色
function changeCurveColor(color) {
    settings.curveColor = color;
    drawGraph();
    saveSettings();
}

// 改变按钮颜色
function changeButtonColor(color) {
    settings.buttonColor = color;
    
    // 更新CSS变量或内联样式
    const style = document.createElement('style');
    style.textContent = `
        .settings-btn,
        button:not(.btn-secondary):not(.switch-btn):not(.zoom-btn):not(.play-button) {
            background: linear-gradient(135deg, ${color} 0%, ${adjustColor(color, -20)} 100%) !important;
        }
        .play-button {
            background: linear-gradient(135deg, ${color} 0%, ${adjustColor(color, -20)} 100%) !important;
        }
    `;
    
    // 移除旧的样式
    const oldStyle = document.getElementById('dynamic-color-style');
    if (oldStyle) {
        oldStyle.remove();
    }
    
    style.id = 'dynamic-color-style';
    document.head.appendChild(style);
    saveSettings();
}

// 改变小数精度
function changePrecision(precision) {
    const prec = parseInt(precision);
    settings.decimalPrecision = prec;
    
    const precisionValue = document.getElementById('precisionValue');
    if (precisionValue) {
        precisionValue.textContent = prec + (currentLanguage === 'zh' ? '位' : ' digits');
    }
    
    saveSettings();
}

// 调整颜色亮度
function adjustColor(color, amount) {
    const num = parseInt(color.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

// 重置设置
function resetSettings() {
    settings = {
        language: 'zh',
        fontSize: 16,
        bgColor: '#667eea',
        curveColor: '#667eea',
        buttonColor: '#667eea',
        showAxisLabels: true,
        decimalPrecision: 2
    };
    
    // 重置UI
    document.getElementById('languageSelect').value = 'zh';
    document.getElementById('fontSizeSlider').value = 16;
    document.getElementById('bgColorPicker').value = '#667eea';
    document.getElementById('curveColorPicker').value = '#667eea';
    document.getElementById('buttonColorPicker').value = '#667eea';
    document.getElementById('precisionSlider').value = 2;
    
    changeLanguage('zh');
    changeFontSize(16);
    
    // 应用默认背景渐变
    const darkerColor = adjustColor('#667eea', -30);
    const gradient = `linear-gradient(135deg, #667eea 0%, ${darkerColor} 100%)`;
    document.body.style.background = gradient;
    
    changeCurveColor('#667eea');
    changeButtonColor('#667eea');
    
    localStorage.removeItem('mathPlotterSettings');
}

// 保存设置到localStorage
function saveSettings() {
    localStorage.setItem('mathPlotterSettings', JSON.stringify(settings));
}

// 从localStorage加载设置
function loadSettings() {
    const saved = localStorage.getItem('mathPlotterSettings');
    if (saved) {
        try {
            settings = JSON.parse(saved);
            
            // 应用设置
            document.getElementById('languageSelect').value = settings.language;
            document.getElementById('fontSizeSlider').value = settings.fontSize;
            document.getElementById('bgColorPicker').value = settings.bgColor;
            document.getElementById('curveColorPicker').value = settings.curveColor;
            document.getElementById('buttonColorPicker').value = settings.buttonColor;
            
            // 应用坐标轴标签设置
            if (settings.showAxisLabels !== undefined) {
                document.getElementById('axisLabelsToggle').checked = settings.showAxisLabels;
            }
            
            // 应用小数精度设置
            if (settings.decimalPrecision !== undefined) {
                document.getElementById('precisionSlider').value = settings.decimalPrecision;
                const precisionValue = document.getElementById('precisionValue');
                if (precisionValue) {
                    precisionValue.textContent = settings.decimalPrecision + (settings.language === 'zh' ? '位' : ' digits');
                }
            }
            
            changeLanguage(settings.language);
            changeFontSize(settings.fontSize);
            
            // 应用背景渐变
            const darkerColor = adjustColor(settings.bgColor, -30);
            const gradient = `linear-gradient(135deg, ${settings.bgColor} 0%, ${darkerColor} 100%)`;
            document.body.style.background = gradient;
            
            changeCurveColor(settings.curveColor);
            changeButtonColor(settings.buttonColor);
        } catch (e) {
            console.error('Failed to load settings:', e);
        }
    }
}

// 保存到JSON文件
function saveToFile() {
    // 收集所有数据
    const data = {
        version: '1.0',
        timestamp: new Date().toISOString(),
        settings: settings,
        function: currentFunction,
        coordinateSystem: coordinateSystem,
        zoomLevel: zoomLevel,
        parameters: {}
    };
    
    // 保存参数值和范围
    Object.keys(parameters).forEach(param => {
        data.parameters[param] = {
            value: parameters[param].value,
            min: parameters[param].min,
            max: parameters[param].max,
            step: parameters[param].step
        };
    });
    
    // 创建JSON字符串
    const jsonStr = JSON.stringify(data, null, 2);
    
    // 创建Blob对象
    const blob = new Blob([jsonStr], { type: 'application/json' });
    
    // 创建下载链接
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `math-plotter-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    // 显示提示
    showNotification(currentLanguage === 'zh' ? '✅ 文件已保存！' : '✅ File saved!');
}

// 从JSON文件读取
function loadFromFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    readFile(file);
    
    // 清空input，允许重复选择同一文件
    event.target.value = '';
}

// 读取文件内容
function readFile(file) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            applyLoadedData(data);
        } catch (error) {
            showNotification(currentLanguage === 'zh' ? '❌ 文件格式错误！' : '❌ Invalid file format!', true);
            console.error('Failed to parse JSON:', error);
        }
    };
    
    reader.onerror = function() {
        showNotification(currentLanguage === 'zh' ? '❌ 读取文件失败！' : '❌ Failed to read file!', true);
    };
    
    reader.readAsText(file);
}

// 应用加载的数据
function applyLoadedData(data) {
    // 验证版本
    if (!data.version) {
        showNotification(currentLanguage === 'zh' ? '❌ 无效的文件格式！' : '❌ Invalid file format!', true);
        return;
    }
    
    // 恢复设置
    if (data.settings) {
        settings = data.settings;
        
        // 更新UI
        document.getElementById('languageSelect').value = settings.language;
        document.getElementById('fontSizeSlider').value = settings.fontSize;
        document.getElementById('bgColorPicker').value = settings.bgColor;
        document.getElementById('curveColorPicker').value = settings.curveColor;
        document.getElementById('buttonColorPicker').value = settings.buttonColor;
        
        // 应用坐标轴标签设置
        if (settings.showAxisLabels !== undefined) {
            document.getElementById('axisLabelsToggle').checked = settings.showAxisLabels;
        }
        
        // 应用小数精度设置
        if (settings.decimalPrecision !== undefined) {
            document.getElementById('precisionSlider').value = settings.decimalPrecision;
            const precisionValue = document.getElementById('precisionValue');
            if (precisionValue) {
                precisionValue.textContent = settings.decimalPrecision + (settings.language === 'zh' ? '位' : ' digits');
            }
        }
        
        changeLanguage(settings.language);
        changeFontSize(settings.fontSize);
        
        const darkerColor = adjustColor(settings.bgColor, -30);
        const gradient = `linear-gradient(135deg, ${settings.bgColor} 0%, ${darkerColor} 100%)`;
        document.body.style.background = gradient;
        
        changeCurveColor(settings.curveColor);
        changeButtonColor(settings.buttonColor);
    }
    
    // 恢复函数表达式
    if (data.function) {
        currentFunction = data.function;
        document.getElementById('functionInput').value = currentFunction;
    }
    
    // 恢复坐标系
    if (data.coordinateSystem) {
        coordinateSystem = data.coordinateSystem;
        setCoordinateSystem(coordinateSystem);
    }
    
    // 恢复缩放级别
    if (data.zoomLevel !== undefined) {
        zoomLevel = data.zoomLevel;
        updateZoomDisplay();
    }
    
    // 恢复参数
    if (data.parameters) {
        parameters = {};
        parameterValues = {};
        
        Object.keys(data.parameters).forEach(param => {
            parameters[param] = data.parameters[param];
            parameterValues[param] = data.parameters[param].value;
        });
        
        // 重新创建参数控件
        createParameterControls();
    }
    
    // 重新绘制图像
    drawGraph();
    
    showNotification(currentLanguage === 'zh' ? '✅ 文件已加载！' : '✅ File loaded!');
}

// 显示通知
function showNotification(message, isError = false) {
    // 创建通知元素
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 25px;
        background: ${isError ? '#f44336' : '#4caf50'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 10000;
        font-weight: bold;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // 3秒后移除
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 初始化拖拽区域
function initDropZone() {
    const dropZone = document.getElementById('dropZone');
    
    // 防止默认行为
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });
    
    // 高亮显示
    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, highlight, false);
    });
    
    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, unhighlight, false);
    });
    
    // 处理文件掉落
    dropZone.addEventListener('drop', handleDrop, false);
    
    // 点击也可以触发文件选择
    dropZone.addEventListener('click', function() {
        document.getElementById('fileInput').click();
    });
}

// 防止默认行为
function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

// 高亮显示
function highlight(e) {
    const dropZone = document.getElementById('dropZone');
    dropZone.classList.add('dragover');
}

// 取消高亮
function unhighlight(e) {
    const dropZone = document.getElementById('dropZone');
    dropZone.classList.remove('dragover');
}

// 处理文件掉落
function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    
    if (files.length > 0) {
        const file = files[0];
        
        // 检查文件类型
        if (file.type === 'application/json' || file.name.endsWith('.json')) {
            readFile(file);
        } else {
            showNotification(currentLanguage === 'zh' ? '❌ 请上传JSON文件！' : '❌ Please upload a JSON file!', true);
        }
    }
}

// 初始化鼠标事件
function initMouseEvents() {
    const canvasContainer = canvas.parentElement;
    
    // 创建坐标浮窗
    coordinateTooltip = document.createElement('div');
    coordinateTooltip.className = 'coordinate-tooltip';
    coordinateTooltip.style.display = 'none';
    canvasContainer.appendChild(coordinateTooltip);
    
    let isMouseDown = false;
    
    // 鼠标按下
    canvas.addEventListener('mousedown', function(e) {
        isMouseDown = true;
        updateCoordinateTooltip(e);
    });
    
    // 鼠标移动
    canvas.addEventListener('mousemove', function(e) {
        if (isMouseDown) {
            updateCoordinateTooltip(e);
        } else {
            // 鼠标未按下时，只更新浮窗位置，不吸附
            updateCoordinateDisplay(e);
        }
    });
    
    // 鼠标释放
    canvas.addEventListener('mouseup', function() {
        isMouseDown = false;
        coordinateTooltip.style.display = 'none';
        // 清除吸附点
        if (currentSnapPoint !== null) {
            currentSnapPoint = null;
            drawGraph();
        }
    });
    
    // 鼠标离开
    canvas.addEventListener('mouseleave', function() {
        isMouseDown = false;
        coordinateTooltip.style.display = 'none';
        // 清除吸附点
        if (currentSnapPoint !== null) {
            currentSnapPoint = null;
            drawGraph();
        }
    });
}

// 更新坐标浮窗(带吸附功能)
function updateCoordinateTooltip(e) {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const baseScale = Math.min(width, height) / 20;
    const scale = baseScale * zoomLevel;
    
    let x, y, snappedX, snappedY;
    let isSnapped = false;
    
    if (coordinateSystem === 'cartesian') {
        // 直角坐标系
        x = (px - centerX) / scale;
        y = -(py - centerY) / scale;
        
        // 尝试吸附到曲线
        const snapResult = snapToCurve(px, py, scale, centerX, centerY);
        if (snapResult.snapped) {
            snappedX = snapResult.x;
            snappedY = snapResult.y;
            isSnapped = true;
            
            const prec = settings.decimalPrecision;
            coordinateTooltip.textContent = `x: ${snappedX.toFixed(prec)}, y: ${snappedY.toFixed(prec)} ✓`;
        } else {
            const prec = settings.decimalPrecision;
            coordinateTooltip.textContent = `x: ${x.toFixed(prec)}, y: ${y.toFixed(prec)}`;
        }
    } else if (coordinateSystem === 'bipolar') {
        // 双极坐标系 - 从笛卡尔坐标反算(u, v)
        const focalDist = Math.min(width, height) / 6 * zoomLevel;
        const dx = px - centerX;
        const dy = -(py - centerY);
        const dL = Math.sqrt((dx + focalDist) * (dx + focalDist) + dy * dy);
        const dR = Math.sqrt((dx - focalDist) * (dx - focalDist) + dy * dy);
        
        let u = 0, v = 0;
        if (dL > 0 && dR > 0) {
            u = Math.log(dL / dR);
            const cosV = (dL * dL + dR * dR - 4 * focalDist * focalDist) / (2 * dL * dR);
            v = Math.acos(Math.max(-1, Math.min(1, cosV)));
        }
        
        const prec = settings.decimalPrecision;
        coordinateTooltip.textContent = `u: ${u.toFixed(prec)}, v: ${(v * 180 / Math.PI).toFixed(1)}°`;
    } else {
        // 极坐标系
        const dx = px - centerX;
        const dy = -(py - centerY);
        const r = Math.sqrt(dx * dx + dy * dy) / scale;
        let theta = Math.atan2(dy, dx);
        if (theta < 0) theta += 2 * Math.PI;
        
        const prec = settings.decimalPrecision;
        coordinateTooltip.textContent = `r: ${r.toFixed(prec)}, θ: ${(theta * 180 / Math.PI).toFixed(1)}°`;
    }
    
    // 如果吸附状态改变，需要重绘
    const wasSnapped = currentSnapPoint !== null;
    
    if (isSnapped && coordinateSystem === 'cartesian') {
        const snapPx = centerX + snappedX * scale;
        const snapPy = centerY - snappedY * scale;
        
        // 检查吸附点是否变化
        const pointChanged = !currentSnapPoint || currentSnapPoint.x !== snapPx || currentSnapPoint.y !== snapPy;
        
        if (pointChanged) {
            // 吸附点变化，重绘画布并绘制新红点
            drawGraph();
            drawSnapPoint(snapPx, snapPy, false);
            currentSnapPoint = { x: snapPx, y: snapPy };
        } else {
            // 吸附点未变化，只重新绘制红点到新位置(跟随鼠标)
            drawGraph();
            drawSnapPoint(snapPx, snapPy, false);
        }
        
        coordinateTooltip.style.left = (snapPx + 15) + 'px';
        coordinateTooltip.style.top = (snapPy - 30) + 'px';
    } else {
        // 脱离吸附，清除红点
        if (wasSnapped) {
            currentSnapPoint = null;
            drawGraph(); // 重绘以清除红点
        }
        
        coordinateTooltip.style.left = (e.clientX - rect.left + 15) + 'px';
        coordinateTooltip.style.top = (e.clientY - rect.top - 30) + 'px';
    }
    
    // 显示浮窗
    coordinateTooltip.style.display = 'block';
}

// 仅显示坐标（不带吸附功能）
function updateCoordinateDisplay(e) {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const baseScale = Math.min(width, height) / 20;
    const scale = baseScale * zoomLevel;
    
    if (coordinateSystem === 'cartesian') {
        // 直角坐标系
        const x = (px - centerX) / scale;
        const y = -(py - centerY) / scale;
        const prec = settings.decimalPrecision;
        coordinateTooltip.textContent = `x: ${x.toFixed(prec)}, y: ${y.toFixed(prec)}`;
    } else if (coordinateSystem === 'bipolar') {
        // 双极坐标系 - 从笛卡尔坐标反算(u, v)
        const focalDist = Math.min(width, height) / 6 * zoomLevel;
        const dx = px - centerX;
        const dy = -(py - centerY);
        const dL = Math.sqrt((dx + focalDist) * (dx + focalDist) + dy * dy);
        const dR = Math.sqrt((dx - focalDist) * (dx - focalDist) + dy * dy);
        
        let u = 0, v = 0;
        if (dL > 0 && dR > 0) {
            u = Math.log(dL / dR);
            const cosV = (dL * dL + dR * dR - 4 * focalDist * focalDist) / (2 * dL * dR);
            v = Math.acos(Math.max(-1, Math.min(1, cosV)));
        }
        
        const prec = settings.decimalPrecision;
        coordinateTooltip.textContent = `u: ${u.toFixed(prec)}, v: ${(v * 180 / Math.PI).toFixed(1)}°`;
    } else {
        // 极坐标系
        const dx = px - centerX;
        const dy = -(py - centerY);
        const r = Math.sqrt(dx * dx + dy * dy) / scale;
        let theta = Math.atan2(dy, dx);
        if (theta < 0) theta += 2 * Math.PI;
        
        const prec = settings.decimalPrecision;
        coordinateTooltip.textContent = `r: ${r.toFixed(prec)}, θ: ${(theta * 180 / Math.PI).toFixed(1)}°`;
    }
    
    // 清除吸附点
    if (currentSnapPoint !== null) {
        currentSnapPoint = null;
        drawGraph();
    }
    
    coordinateTooltip.style.left = (e.clientX - rect.left + 15) + 'px';
    coordinateTooltip.style.top = (e.clientY - rect.top - 30) + 'px';
    coordinateTooltip.style.display = 'block';
}

// 吸附到曲线
function snapToCurve(mousePx, mousePy, scale, centerX, centerY) {
    if (!currentFunction) return { snapped: false };
    
    const searchRadiusPixels = 20; // 吸附半径（像素）
    const step = 0.01; // 搜索步长
    let minDistance = Infinity;
    let closestPoint = null;
    
    // 将鼠标位置转换为数学坐标
    const mouseX = (mousePx - centerX) / scale;
    
    // 在鼠标附近搜索曲线上的点
    for (let x = mouseX - searchRadiusPixels / scale; x <= mouseX + searchRadiusPixels / scale; x += step) {
        try {
            const y = evaluateFunction(x);
            
            if (isFinite(y)) {
                // 计算屏幕距离
                const screenX = centerX + x * scale;
                const screenY = centerY - y * scale;
                
                const screenDistance = Math.sqrt(
                    Math.pow(screenX - mousePx, 2) + 
                    Math.pow(screenY - mousePy, 2)
                );
                
                if (screenDistance < searchRadiusPixels && screenDistance < minDistance) {
                    minDistance = screenDistance;
                    closestPoint = { x: x, y: y };
                }
            }
        } catch (e) {
            continue;
        }
    }
    
    if (closestPoint) {
        return { snapped: true, x: closestPoint.x, y: closestPoint.y };
    }
    
    return { snapped: false };
}

// 绘制吸附点
function drawSnapPoint(x, y, clearFirst = true) {
    // 如果需要，先重绘以清除之前的点
    if (clearFirst) {
        drawGraph();
    }
    
    ctx.fillStyle = '#ff0000';
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, 2 * Math.PI);
    ctx.fill();
    
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
}

// 切换坐标轴标签显示
function toggleAxisLabels(show) {
    settings.showAxisLabels = show;
    drawGraph();
    saveSettings();
}
