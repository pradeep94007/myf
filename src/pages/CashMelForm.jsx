import React, { useState } from "react";
import {
    Box,
    Heading,
    VStack,
    FormControl,
    FormLabel,
    Input,
    Select,
    Button,
    useToast,
    Flex,
} from "@chakra-ui/react";

import * as XLSX from "xlsx";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";

/* ---------------- Format DD/MM/YYYY ---------------- */
const formatDisplayDate = (input) => {
    const digits = input.replace(/\D/g, "").slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return digits.slice(0, 2) + "/" + digits.slice(2);
    return digits.slice(0, 2) + "/" + digits.slice(2, 4) + "/" + digits.slice(4);
};

/* --------------- Convert DD/MM/YYYY → ISO ------------ */
const convertToISO = (display) => {
    const [d, m, y] = display.split("/");
    if (!d || !m || !y || y.length !== 4) return "";
    return `${y}-${m}-${d}`;
};

const CashMelForm = () => {
    const { t } = useTranslation();
    const toast = useToast();
    const navigate = useNavigate();
    const { id } = useParams();

    const [loading, setLoading] = useState(false);

    const [form, setForm] = useState({
        date: "",
        dateDisplay: "",
        name: "",
        receiptPaymentNo: "",
        vyavharType: "",
        category: "",
        amount: "",
        excelFile: null,
        excelData: [],
    });

    const handleChange = (key, value) => {
        setForm((prev) => ({ ...prev, [key]: value }));
    };

    /* ------------ Excel Upload --------------- */
    const handleExcelUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setForm((prev) => ({ ...prev, excelFile: file }));

        const reader = new FileReader();
        reader.onload = (evt) => {
            const data = evt.target.result;
            const workbook = XLSX.read(data, { type: "binary" });
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            const rows = XLSX.utils.sheet_to_json(sheet);

            console.log("Excel Rows:", rows);
            setForm((prev) => ({ ...prev, excelData: rows }));
        };
        reader.readAsBinaryString(file);
    };

    /* ------------------ Submit --------------------- */
    const handleSubmit = async () => {
        if (
            !form.date ||
            !form.name ||
            !form.receiptPaymentNo ||
            !form.vyavharType ||
            !form.category ||
            !form.amount
        ) {
            toast({
                title: "Please fill all required fields",
                status: "error",
                duration: 3000,
                position: "top",
            });
            return;
        }

        setLoading(true);

        try {
            const fd = new FormData();
            fd.append("date", form.date);
            fd.append("name", form.name);
            fd.append("receiptPaymentNo", form.receiptPaymentNo);
            fd.append("vyavharType", form.vyavharType);
            fd.append("category", form.category);
            fd.append("amount", form.amount);

            if (form.excelFile) {
                fd.append("excel", form.excelFile);
            }

            const res = await fetch(`http://localhost:5000/api/cashmel/${id}`, {
                method: "POST",
                body: fd,
            });

            if (!res.ok) throw new Error("Failed");

            toast({
                title: "Saved Successfully",
                status: "success",
                duration: 3000,
                position: "top",
            });

            setTimeout(() => navigate("/cashmel/details/" + id), 800);
        } catch (err) {
            toast({
                title: "Error saving data",
                status: "error",
                duration: 3000,
                position: "top",
            });
        }

        setLoading(false);
    };

    /* ==================== UI ==================== */

    return (
        <Box p={8} maxW="900px" mx="auto" bg="#F8FAF9" minH="100vh">
           <Flex justify="space-between" align="center" mb={6}>
    <Heading color="#1E4D2B" fontWeight="700">
        રોકડ નોંધ ફોર્મ
    </Heading>

    <Button
        colorScheme="green"
        rounded="lg"
        size="md"
        onClick={() => navigate("/cashmel/details")}
    >
        ક્રિયાઓ
    </Button>
</Flex>


            <Box p={6} bg="white" rounded="2xl" shadow="md" borderWidth="1px">
                <Heading
                    size="md"
                    mb={4}
                    color="green.700"
                    borderLeft="4px solid #2A7F62"
                    pl={3}
                >
                    {t("entryDetails")}
                </Heading>

                <VStack spacing={4}>

                    {/* DATE */}
                    <FormControl>
                        <FormLabel fontWeight="600">{t("date")}</FormLabel>
                        <Input
                            type="text"
                            placeholder="DD/MM/YYYY"
                            size="lg"
                            bg="gray.100"
                            value={form.dateDisplay}
                            onChange={(e) => {
                                const display = formatDisplayDate(e.target.value);
                                const iso = convertToISO(display);
                                handleChange("dateDisplay", display);
                                handleChange("date", iso);
                            }}
                        />
                    </FormControl>

                    {/* NAME */}
                    <FormControl>
                        <FormLabel fontWeight="600">{t("name")}</FormLabel>
                        <Input
                            size="lg"
                            bg="gray.100"
                            value={form.name}
                            onChange={(e) => handleChange("name", e.target.value)}
                        />
                    </FormControl>

                    {/* RECEIPT PAYMENT NO */}
                    <FormControl>
                        <FormLabel fontWeight="600">{t("receiptPaymentNo")}</FormLabel>
                        <Input
                            size="lg"
                            bg="gray.100"
                            value={form.receiptPaymentNo}
                            onChange={(e) => handleChange("receiptPaymentNo", e.target.value)}
                        />
                    </FormControl>

                    {/* VYAVHAR TYPE */}
                    <FormControl>
                        <FormLabel fontWeight="600">{t("vyavharType")}</FormLabel>
                        <Select
                            size="lg"
                            bg="gray.100"
                            value={form.vyavharType}
                            onChange={(e) => handleChange("vyavharType", e.target.value)}
                        >
                            <option value="">{t("select")}</option>
                            <option value="aavak">{t("aavak")}</option>
                            <option value="javak">{t("javak")}</option>
                        </Select>
                    </FormControl>

                    {/* CATEGORY */}
                    <FormControl>
                        <FormLabel fontWeight="600">{t("selectCategory")}</FormLabel>
                        <Select
                            size="lg"
                            bg="gray.100"
                            value={form.category}
                            isDisabled={!form.vyavharType}
                            onChange={(e) => handleChange("category", e.target.value)}
                        >
                            <option value="">{t("selectCategory")}</option>

                            {/* AAVAK */}
                            {form.vyavharType === "aavak" && (
                                <>
                                    <option value="makaanVara">{t("makaanVara")}</option>
                                    <option value="bijliVerashe">{t("bijliVerashe")}</option>
                                    <option value="paniVero">{t("paniVero")}</option>
                                </>
                            )}

                            {/* JAVAK */}
                            {form.vyavharType === "javak" && (
                                <>
                                    <option value="smsCharge">{t("smsCharge")}</option>
                                    <option value="employeeSalary">{t("employeeSalary")}</option>
                                    <option value="stationaryKharch">{t("stationaryKharch")}</option>
                                </>
                            )}
                        </Select>
                    </FormControl>

                    {/* AMOUNT */}
                    <FormControl>
                        <FormLabel fontWeight="600">{t("amount")}</FormLabel>
                        <Input
                            type="number"
                            size="lg"
                            bg="gray.100"
                            value={form.amount}
                            onChange={(e) => handleChange("amount", e.target.value)}
                        />
                    </FormControl>

                    {/* EXCEL UPLOAD */}
                    <FormControl>
                        <FormLabel fontWeight="600">Upload Excel (.xlsx)</FormLabel>
                        <Input
                            type="file"
                            accept=".xlsx"
                            size="lg"
                            bg="gray.100"
                            onChange={handleExcelUpload}
                        />
                    </FormControl>

                    {/* SUBMIT BUTTON */}
                    <Button
                        colorScheme="green"
                        size="lg"
                        width="100%"
                        rounded="xl"
                        isLoading={loading}
                        onClick={handleSubmit}
                    >
                        {t("submit")}
                    </Button>
                </VStack>
            </Box>
        </Box>
    );
};

export default CashMelForm;
