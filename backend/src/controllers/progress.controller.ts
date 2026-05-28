import { Request, Response, NextFunction } from "express";
import z from "zod";
import GroupModel from "../models/Group.model";
import GroupMemberModel from "../models/groupMember.model";
import GroupProgressModel from "../models/GroupProgress.model";

const createProgressSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  link: z.string().url("Link must be a valid URL"),
});

const updateProgressSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  description: z.string().min(1, "Description is required").optional(),
  link: z.string().url("Link must be a valid URL").optional(),
});
export const createProgress = async (req: Request, res: Response) => {
  const groupId = Array.isArray(req.params.groupId) ? req.params.groupId[0] : req.params.groupId;
  const userId = req.user.id;

  try {
    const data = createProgressSchema.parse(req.body);

    //validate group exist
    const group = await GroupModel.findById(groupId).populate("bootcamp");

    if (!group) {
      return res.status(404).json({
        message: "Group or bootcamp not found",
      });
    }

    const bootcamp = group.bootcamp as any;
    if (!bootcamp || bootcamp.isDeleted) {
      return res.status(404).json({
        message: "Group or bootcamp not found",
      });
    }

    // membership check
    const isMember = await GroupMemberModel.findOne({
      group: groupId,
      user: userId,
    });

    if (!isMember) {
      return res.status(403).json({
        message: "You are not a member of this group",
      });
    }

    // week calculate
    const msPerWeek = 7 * 24 * 60 * 60 * 1000;

    const elapsed = Date.now() - group.createdAt.getTime();

    const weekNumber = Math.max(1, Math.floor(elapsed / msPerWeek) + 1);

    // create progress
    const progress = await GroupProgressModel.create({
      ...data,
      group: groupId,
      bootcamp: group.bootcamp._id,
      submittedBy: userId,
      weekNumber,
    });

    return res.status(201).json({
      message: "Progress created successfully",
      progress,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Progress already submitted for this week",
      });
    }

    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: "Validation error",
        errors: error.issues,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const updateProgressDetail = async (req: Request, res: Response) => {
  const progressId = Array.isArray(req.params.progressId) ? req.params.progressId[0] : req.params.progressId;
  const groupId = Array.isArray(req.params.groupId) ? req.params.groupId[0] : req.params.groupId;
  const userId = req.user.id;

  try {
    const data = updateProgressSchema.parse(req.body);

    const updated = await GroupProgressModel.findOneAndUpdate(
      {
        _id: progressId,
        group: groupId,
        submittedBy: userId,
      },
      { $set: data },
      {
        returnDocument: "after",
        runValidators: true,
      },
    );

    if (!updated) {
      return res.status(403).json({
        message: "Not allowed or progress not found",
      });
    }

    return res.status(200).json({
      message: "Progress updated successfully",
      data: updated,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: "Validation error",
        errors: error.issues,
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
export const getProgressDetail = async (req: Request, res: Response) => {
  const groupId = Array.isArray(req.params.groupId) ? req.params.groupId[0] : req.params.groupId;
  const userId = req.user.id;

  try {
    // validate group
    const group = await GroupModel.findById(groupId);
    if (!group) {
      return res.status(404).json({
        message: "Group not found",
      });
    }

    const progressData = await GroupProgressModel.find({ group: groupId });

    return res.status(200).json({
      message: "Successfully fetched data",
      data: progressData,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getAllWeekProgress = async (req: Request, res: Response) => {
  const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
  const weekNumber = req.query.week;

  try {
    // build query
    const query: { bootcamp: string; weekNumber?: number } = {
      bootcamp: bootcampId,
    };

    if (weekNumber) {
      query.weekNumber = Number(weekNumber);
    }

    const progress = await GroupProgressModel.find(query);

    return res.status(200).json({
      message: progress.length
        ? "Progress fetched successfully"
        : "No progress found",
      data: progress,
    });
  } catch (err) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

export const getMissingGroup = async (req: Request, res: Response) => {
  const bootcampId = Array.isArray(req.params.bootcampId) ? req.params.bootcampId[0] : req.params.bootcampId;
  const weekNumber = Array.isArray(req.params.weekNumber) ? req.params.weekNumber[0] : req.params.weekNumber;

  try {
    const progress = await GroupProgressModel.find({
      bootcamp: bootcampId,
      weekNumber: Number(weekNumber),
    });

    const submittedGroupIds = new Set(progress.map((p) => p.group.toString()));

    // fetch all groups
    const groups = await GroupModel.find({ bootcamp: bootcampId });

    // filter missing
    const missingGroups = groups.filter(
      (g) => !submittedGroupIds.has(g._id.toString()),
    );

    return res.status(200).json({
      message: "Missing groups fetched successfully",
      data: missingGroups,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
    });
  }
};
