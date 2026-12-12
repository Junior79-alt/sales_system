# =========================================================
# DELETE USER
# =========================================================
@router.delete("/{user_id}")
def delete_user(
    request: Request,
    user_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.role.lower() != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    user = crud.get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    if user.role.lower() == "admin":
        raise HTTPException(status_code=400, detail="Cannot delete admin")

    email = user.email
    name = user.name
    
    # ✅ Futa data yote inayohusiana kwanza (kama cascade haifanyi kazi)
    try:
        # Futa notes (zote mbili: alizopokea na alizoandika)
        db.query(models.AgentNote).filter(
            (models.AgentNote.staff_id == user_id) | 
            (models.AgentNote.created_by == user_id)
        ).delete(synchronize_session=False)
        
        # Futa agent data
        db.query(models.AgentData).filter(models.AgentData.staff_id == user_id).delete(synchronize_session=False)
        
        # Futa agent capital
        db.query(models.AgentCapital).filter(models.AgentCapital.staff_id == user_id).delete(synchronize_session=False)
        
        # Futa sales
        db.query(models.Sale).filter(models.Sale.user_id == user_id).delete(synchronize_session=False)
        
        # Futa audit logs za user
        db.query(models.AuditLog).filter(models.AuditLog.user_id == user_id).delete(synchronize_session=False)
        
        # ✅ Sasa futa user
        db.delete(user)
        db.commit()
        
        # ✅ Log action baada ya kufuta (user_id = current_user.id, sio user aliyefutwa)
        log_action(db, current_user.id, "delete_user", f"Deleted: {email} ({name})", request)
        
        return {"message": f"User {name} deleted successfully", "email": email}
    
    except Exception as e:
        db.rollback()
        print(f"❌ Delete user error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to delete user: {str(e)}")