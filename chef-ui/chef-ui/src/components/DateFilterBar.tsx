// src/components/BillFilterBar.tsx
import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

type Props = {
    startDate: Date | null;
    endDate: Date | null;
    setStartDate: (date: Date | null) => void;
    setEndDate: (date: Date | null) => void;
    onFilter: () => void;
};

const DateFilterBar: React.FC<Props> = ({
    startDate,
    endDate,
    setStartDate,
    setEndDate,
    onFilter,
}) => {
    return (
        <div className="flex items-center gap-4 mb-4">
            <div>
                <label className="block text-sm font-medium">Start</label>
                <DatePicker
                    selected={startDate}
                    onChange={setStartDate}
                    showTimeSelect
                    dateFormat="yyyy-MM-dd HH:mm"
                    timeFormat="HH:mm"
                    className="border rounded px-2 py-1"
                />
            </div>
            <div>
                <label className="block text-sm font-medium">End</label>
                <DatePicker
                    selected={endDate}
                    onChange={setEndDate}
                    showTimeSelect
                    dateFormat="yyyy-MM-dd HH:mm"
                    timeFormat="HH:mm"
                    className="border rounded px-2 py-1"
                />
            </div>
            <button
                onClick={onFilter}
                className="bg-blue-600 text-white rounded px-4 py-2 hover:bg-blue-700"
            >
                Filter
            </button>
        </div>
    );
};

export default DateFilterBar;
