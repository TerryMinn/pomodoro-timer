import { useState, useEffect, useCallback } from "react";
import {
  Button,
  Typography,
  Space,
  Tag,
  Progress,
  Card,
  Tooltip,
  Divider,
  Row,
  Col,
  theme,
  ConfigProvider,
  Select,
} from "antd";
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  RedoOutlined,
  CoffeeOutlined,
  FireOutlined,
  CheckCircleOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";

const { Title, Text } = Typography;

type Mode = "work" | "shortBreak" | "longBreak";

const MODES: Record<
  Mode,
  { label: string; icon: React.ReactNode; color: string }
> = {
  work: {
    label: "Focus",
    icon: <FireOutlined />,
    color: "#ff4d4f",
  },
  shortBreak: {
    label: "Short Break",
    icon: <CoffeeOutlined />,
    color: "#52c41a",
  },
  longBreak: {
    label: "Long Break",
    icon: <ThunderboltOutlined />,
    color: "#1677ff",
  },
};

export default function PomodoroTimer() {
  const { token } = theme.useToken();

  const [workMinutes, setWorkMinutes] = useState(25);
  const [shortMinutes, setShortMinutes] = useState(5);
  const [longMinutes, setLongMinutes] = useState(15);

  const [mode, setMode] = useState<Mode>("work");
  const [timeLeft, setTimeLeft] = useState(workMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);

  const currentTotal = mode === "work" ? workMinutes * 60 : mode === "shortBreak" ? shortMinutes * 60 : longMinutes * 60;
  const progress = ((currentTotal - timeLeft) / currentTotal) * 100;

  const formatTime = useCallback((seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  }, []);

  // Reset when duration settings change
  useEffect(() => {
    const total = currentTotal;
    setTimeLeft((prev) => (prev > total ? total : prev));
    if (!isRunning) setTimeLeft(total);
  }, [workMinutes, shortMinutes, longMinutes]);

  const handleSessionEnd = useCallback(() => {
    setIsRunning(false);
    if (mode === "work") {
      const newSessions = completedSessions + 1;
      setCompletedSessions(newSessions);
      const nextMode: Mode = newSessions % 4 === 0 ? "longBreak" : "shortBreak";
      setMode(nextMode);
      const dur =
        nextMode === "longBreak" ? longMinutes * 60 : shortMinutes * 60;
      setTimeLeft(dur);
    } else {
      setMode("work");
      setTimeLeft(workMinutes * 60);
    }
  }, [mode, completedSessions, workMinutes, shortMinutes, longMinutes]);

  useEffect(() => {
    if (!isRunning) return;
    if (timeLeft <= 0) {
      handleSessionEnd();
      return;
    }
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, handleSessionEnd]);

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(
      mode === "work"
        ? workMinutes * 60
        : mode === "shortBreak"
        ? shortMinutes * 60
        : longMinutes * 60
    );
  };

  const handleModeSwitch = (newMode: Mode) => {
    setMode(newMode);
    setIsRunning(false);
    setTimeLeft(
      newMode === "work"
        ? workMinutes * 60
        : newMode === "shortBreak"
        ? shortMinutes * 60
        : longMinutes * 60
    );
  };

  const circleColor = MODES[mode].color;

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `linear-gradient(135deg, ${circleColor}15, ${circleColor}05)`,
        transition: "background 0.5s ease",
      }}
    >
      <Card
        style={{
          width: 400,
          borderRadius: 20,
          boxShadow: `0 8px 32px ${circleColor}20`,
          transition: "all 0.4s ease",
        }}
        variant="borderless"
      >
        {/* Title */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Title level={2} style={{ margin: 0 }}>
            🍅 Pomodoro Timer
          </Title>
        </div>

        {/* Mode Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20, justifyContent: "center" }}>
          {(Object.entries(MODES) as [Mode, (typeof MODES)[Mode]][]).map(
            ([key, val]) => (
              <Button
                key={key}
                type={mode === key ? "primary" : "default"}
                style={
                  mode === key
                    ? {
                        background: val.color,
                        borderColor: val.color,
                        borderRadius: 20,
                      }
                    : { borderRadius: 20 }
                }
                icon={val.icon}
                size="middle"
                onClick={() => handleModeSwitch(key)}
              >
                {val.label}
              </Button>
            )
          )}
        </div>

        {/* Timer Circle */}
        <div style={{ textAlign: "center", padding: "20px 0" }}>
          <Progress
            type="circle"
            percent={progress}
            format={() => (
              <div style={{ textAlign: "center" }}>
                <div
                  style={{
                    fontSize: 48,
                    fontWeight: 700,
                    fontFamily: "monospace",
                    letterSpacing: 2,
                    lineHeight: 1.1,
                  }}
                >
                  {formatTime(timeLeft)}
                </div>
                <Text type="secondary">{MODES[mode].label}</Text>
              </div>
            )}
            size={220}
            strokeColor={circleColor}
            strokeWidth={6}
          />
        </div>

        {/* Controls */}
        <Space size="large" style={{ display: "flex", justifyContent: "center", width: "100%", marginBottom: 20 }}>
          <Tooltip title={isRunning ? "Pause" : "Start"}>
            <Button
              type="primary"
              shape="circle"
              size="large"
              icon={
                isRunning ? <PauseCircleOutlined /> : <PlayCircleOutlined />
              }
              onClick={() => setIsRunning(!isRunning)}
              style={{
                background: circleColor,
                borderColor: circleColor,
                width: 56,
                height: 56,
                fontSize: 24,
              }}
            />
          </Tooltip>
          <Tooltip title="Reset">
            <Button
              shape="circle"
              size="large"
              icon={<RedoOutlined />}
              onClick={handleReset}
              style={{ width: 56, height: 56, fontSize: 20 }}
            />
          </Tooltip>
          <Tooltip title={completedSessions > 0 ? "Reset sessions" : "No sessions yet"}>
            <Button
              shape="circle"
              size="large"
              icon={<CheckCircleOutlined />}
              onClick={() => {
                setCompletedSessions(0);
                handleReset();
              }}
              style={{ width: 56, height: 56, fontSize: 20 }}
            />
          </Tooltip>
        </Space>

        <Divider />

        {/* Session Progress */}
        <div style={{ textAlign: "center", marginBottom: 16 }}>
          <Text type="secondary" style={{ marginBottom: 8, display: "block" }}>
            Sessions
          </Text>
          <Space size={6}>
            {[0, 1, 2, 3].map((i) => (
              <Tag
                key={i}
                color={i < completedSessions % 4 ? circleColor : "default"}
                style={{
                  borderRadius: 8,
                  padding: "4px 10px",
                  fontSize: 13,
                  cursor: "default",
                }}
              >
                {i < completedSessions % 4 ? "✓" : `${i + 1}`}
              </Tag>
            ))}
          </Space>
          <div style={{ marginTop: 8 }}>
            <Text type="secondary">
              <Statistic
                value={completedSessions}
                suffix={`/ ${Math.floor(
                  completedSessions / 4
                )} cycle(s)`}
                valueStyle={{ fontSize: 14 }}
              />
            </Text>
          </div>
        </div>

        {/* Duration Settings */}
        <Divider style={{ margin: "12px 0" }} />
        <Space direction="vertical" style={{ width: "100%" }} size="small">
          <Row gutter={12}>
            <Col span={8}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Focus
              </Text>
              <Select
                value={workMinutes}
                onChange={setWorkMinutes}
                size="small"
                style={{ width: "100%" }}
                options={[
                  { value: 15, label: "15m" },
                  { value: 20, label: "20m" },
                  { value: 25, label: "25m" },
                  { value: 30, label: "30m" },
                  { value: 45, label: "45m" },
                  { value: 50, label: "50m" },
                  { value: 60, label: "60m" },
                ]}
              />
            </Col>
            <Col span={8}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Short
              </Text>
              <Select
                value={shortMinutes}
                onChange={setShortMinutes}
                size="small"
                style={{ width: "100%" }}
                options={[
                  { value: 3, label: "3m" },
                  { value: 5, label: "5m" },
                  { value: 7, label: "7m" },
                  { value: 10, label: "10m" },
                ]}
              />
            </Col>
            <Col span={8}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Long
              </Text>
              <Select
                value={longMinutes}
                onChange={setLongMinutes}
                size="small"
                style={{ width: "100%" }}
                options={[
                  { value: 10, label: "10m" },
                  { value: 15, label: "15m" },
                  { value: 20, label: "20m" },
                  { value: 30, label: "30m" },
                ]}
              />
            </Col>
          </Row>
        </Space>
      </Card>
    </div>
  );
}
