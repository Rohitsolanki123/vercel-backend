const pdfParse=require("pdf-parse")
const {generateInterviewReport,generateResumePdf}=require("../services/ai.services")
const interviewReportModel=require("../models/interviewReport.models")






/**
 * @description generate interview report on the basis of user self description ,resume pdf and job descripation
 */


// async function genrateInterViewReportController(req,res) {
   

//     const resumeContent=await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText()
//     const {selfDescription,jobDescription}=req.body

//     const interViewReportByAi=await generateInterviewReport({
//         resume:resumeContent.text,
//         selfDescription,
//         jobDescription
//     })
//     console.log("AI response:", interViewReportByAi)
// const InterviewReport=await interviewReportModel.create({
//     user:req.user.id,
//     resume:resumeContent.text,
//     selfDescription ,
//     jobDescription,
//     ...interViewReportByAi
// })

// res.status(201).json({
//     message:"interview report genrated successfully.",
//     InterviewReport
// })

// }
//same


async function generateInterviewReportController(req, res) {
    try {

        console.log("FILE:", req.file);
        console.log("BODY:", req.body);

        const { selfDescription, jobDescription } = req.body;

        if (!jobDescription?.trim()) {
            return res.status(400).json({
                message: "Please provide a job description."
            });
        }

        if (!req.file && !selfDescription?.trim()) {
            return res.status(400).json({
                message: "Please upload a resume PDF or provide a self-description."
            });
        }

        let resumeText = "";
        if (req.file) {
            const parser = new pdfParse.PDFParse({
                data: req.file.buffer
            });

            const resumeContent = await parser.getText();
            resumeText = resumeContent.text;
        }

        const interViewReportByAi = await generateInterviewReport({
            resume: resumeText,
            selfDescription,
            jobDescription
        });

       // console.log("AI response:", interViewReportByAi);

        if (!interViewReportByAi.title) {
    return res.status(400).json({
        message: "AI did not generate job title. Please try again."
    })
}

         console.log("AI title:", interViewReportByAi.title)

        const InterviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeText,
            selfDescription,
            jobDescription,
            ...interViewReportByAi
        });

        console.log("Interview Report saved to DB:", InterviewReport);

        return res.status(201).json({
            message: "Interview report generated successfully.",
            interviewReport: InterviewReport
        });

    } catch (error) {
        console.log("Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
}


async function getInterviewReportByIdController(req,res){
    const {interviewId}=req.params
    const interviewReport=await interviewReportModel.findOne({ _id: interviewId,user:req.user.id })

    if(!interviewReport){
        return res.status(404).json({
            message:"interview report not found."
        })
    }

    res.status(200).json({
        message:"interview report fetched successfully.",
        interviewReport
    })
}


/**
 * @description controller to get all interview report of logged-in user
 */

async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })
}

/**
 * @description controller to generate resume PDF based on user self-description, resume, and job description
 * 
 */

async function generateResumePdfController(req, res) {
    const{interviewReportId}=req.params
    const interviewReport = await interviewReportModel.findOne({ _id: interviewReportId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }
    
    const { resume, selfDescription, jobDescription } = interviewReport
    const pdfBuffer = await generateResumePdf({ resume, selfDescription, jobDescription })

    res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="resume_${interviewReportId}.pdf"`,
        'Content-Length': pdfBuffer.length
    })

    res.send(pdfBuffer)


}


module.exports={generateInterviewReportController,getInterviewReportByIdController,getAllInterviewReportsController,generateResumePdfController}