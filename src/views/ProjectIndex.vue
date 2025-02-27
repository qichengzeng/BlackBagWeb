<template>
	<div class='projectIndex'>
		<div class='data base_info'>
			<el-descriptions :column="3" border title="项目基本信息">
				 <el-descriptions-item min-width="200px" label="项目名称" label-align='center'>{{ projectDetail.name }}</el-descriptions-item>
				 <el-descriptions-item min-width="200px" label="项目描述" label-align='center'>{{ projectDetail.desc }}</el-descriptions-item>
				 <el-descriptions-item min-width="200px" label="消息推送地址" label-align='center'>{{ projectDetail.url }}</el-descriptions-item>
				 <el-descriptions-item min-width="200px" label="创建人" label-align='center'>{{ projectDetail.create_by_name }}</el-descriptions-item>
				 <el-descriptions-item min-width="200px" label="项目创建时间" label-align='center'>{{ projectDetail.create_time }}</el-descriptions-item>
				 <el-descriptions-item min-width="200px" label="项目更新时间" label-align='center'>{{ projectDetail.update_time }}</el-descriptions-item>
				 <el-descriptions-item min-width="200px" label="项目成员" label-align='center'>
					<el-tag v-for="item in projectDetail.user_names"  effect="dark" round style="margin-right: 5px;">{{ item.username }}</el-tag>
				 </el-descriptions-item>
			</el-descriptions>
		</div>
		<div class='data interface_info'>
			<el-descriptions title="数据看板"></el-descriptions>
			<el-row style='margin-bottom: 20px;'>
				<el-col :span="3" style="text-align: center;">
					<el-statistic :value="projectDetail.env_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "env"})}' type="primary" >环境个数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span='3' style="text-align: center;">
					<el-statistic :value="projectDetail.service_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "service"})}' type="primary" >服务个数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span='3' style="text-align: center;">
					<el-statistic :value="projectDetail.plant_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "plant"})}' type="primary" >平台个数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span='3' style="text-align: center;">
					<el-statistic :value="projectDetail.module_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "module"})}' type="primary" >模块个数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span='3' style="text-align: center;">
					<el-statistic :value="projectDetail.page_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "page"})}' type="primary" >页面个数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span='3' style="text-align: center;">
					<el-statistic :value="projectDetail.element_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "element"})}' type="primary" >元素个数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span='3' style="text-align: center;">
					<el-statistic :value="projectDetail.interface_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "api"})}' type="primary" >接口个数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span='3' style="text-align: center;">
					<el-statistic :value="projectDetail.case_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "case"})}' type="primary" >用例个数</el-link>
						</template>
					</el-statistic>
				</el-col>
			</el-row>
			<el-row>
				<el-col :span="3" style="text-align: center; ">
					<el-statistic :value="projectDetail.ui_case_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "case"})}' type="primary" >UI用例数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span="3" style="text-align: center;">
					<el-statistic :value="projectDetail.api_case_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "case"})}' type="primary" >API用例数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span="3" style="text-align: center; ">
					<el-statistic :value="projectDetail.step_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "step"})}' type="primary" >步骤个数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span="3" style="text-align: center;">
					<el-statistic :value="projectDetail.tag_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "tag"})}' type="primary" >标签个数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span="3" style="text-align: center; ">
					<el-statistic :value="projectDetail.suite_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "suite"})}' type="primary" >套件个数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span="3" style="text-align: center;">
					<el-statistic :value="projectDetail.script_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "python"})}' type="primary" >函数个数</el-link>
						</template>
					</el-statistic>
				</el-col>
				<el-col :span="3" style="text-align: center;">
					<el-statistic :value="projectDetail.report_number" value-style='color:#409eff'>
						<template #title>
						    <el-link @click='()=>{this.$router.push({name: "report"})}' type="primary" >报告个数</el-link>
						</template>
					</el-statistic>
				</el-col>
			</el-row>
		</div>
		<div class='data caes_info'>
			<el-descriptions title="用例看板"></el-descriptions>
			<el-row>
				<el-col :span="12">
					<el-table :data="projectDetail.module_detail" class='table'>
							<el-table-column label="模块名称"  min-width="150" align="center">
								<template #default="scope">
								  <el-tag  effect="dark" round>{{ scope.row.module__plant__name }}_{{ scope.row.module__name }}</el-tag>
								</template>
							</el-table-column>
							<el-table-column label="用例总数" prop="count" min-width="80" align="center"/>
							<el-table-column label="API用例总数" prop="api_count" min-width="80" align="center" />
							<el-table-column label="UI用例总数" prop="ui_count" min-width="80" align="center"/>
					</el-table>
				</el-col>
				<el-col :span="12">
					<el-table :data="projectDetail.tag_detail" class='table'>
							<el-table-column label="用例标签"  min-width="100" align="center">
								<template #default="scope">
								  <el-tag  effect="dark" round>{{ scope.row.tag__name }}</el-tag>
								</template>
							</el-table-column>
							<el-table-column label="用例总数" prop="count" min-width="80" align="center"/>
							<el-table-column label="API用例总数" prop="api_count" min-width="80" align="center"/>
							<el-table-column label="UI用例总数" prop="ui_count" min-width="80" align="center"/>
					</el-table>
				</el-col>
			</el-row>
		</div>
	</div>
</template>

<script>
import {mapState} from 'vuex'
export default {
	data() {
		return {
			projectDetail: '',
		}
	},
	methods:{
		async getProject(){
			const response = await this.$api.getProject(this.projectInfo.id)
			if (response.status === 200){
				this.projectDetail = {...response.data.result}
			}
		},
		
	},
	computed: {
		...mapState(['projectInfo'])
		
	},
	created() {
		this.getProject()
	}
}
</script>

<style scoped>
	.projectIndex{
			margin: 10px;
			background-color: ghostwhite;
		}
	.data {
		padding: 10px;
		background-color: white;
		margin-bottom: 10px;
	}
	.projectIndex .card{
		width: 120px;
		height: 120px;
		float: left;
		margin: 10px 20px;
	}
	.table {
		height: calc(100vh - 520px);
	}

		
</style>
